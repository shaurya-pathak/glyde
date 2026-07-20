import crypto from 'node:crypto'
import http from 'node:http'

import { createSession, ensurePoll, getSession, getSessionByJoinCode, setParticipantCount, setReveal, vote } from './sessions.ts'

const port = Number(process.env.PORT || 4177)

/** @type {Map<string, Set<import('node:net').Socket>>} */
const wsClients = new Map()

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  })
  res.end(body)
}

function sendHtml(res, status, html) {
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'text/html; charset=utf-8',
  })
  res.end(html)
}

function notFound(res) {
  sendJson(res, 404, { error: 'Not found' })
}

async function readJson(req) {
  const chunks = []
  for await (const chunk of req)
    chunks.push(chunk)

  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw)
    return {}

  try {
    return JSON.parse(raw)
  }
  catch {
    return {}
  }
}

function publicSession(session) {
  if (!session)
    return null
  return {
    sessionId: session.sessionId,
    joinCode: session.joinCode,
    currentSlide: session.currentSlide,
    polls: session.polls,
    participantCount: session.participantCount,
    createdAt: session.createdAt,
  }
}

function writeWsFrame(socket, text) {
  const payload = Buffer.from(text)
  const length = payload.length
  let header

  if (length < 126) {
    header = Buffer.from([0x81, length])
  }
  else if (length < 65536) {
    header = Buffer.alloc(4)
    header[0] = 0x81
    header[1] = 126
    header.writeUInt16BE(length, 2)
  }
  else {
    header = Buffer.alloc(10)
    header[0] = 0x81
    header[1] = 127
    header.writeBigUInt64BE(BigInt(length), 2)
  }

  socket.write(Buffer.concat([header, payload]))
}

function broadcast(sessionId) {
  const session = getSession(sessionId)
  const clients = wsClients.get(sessionId)
  if (!session || !clients)
    return

  const payload = JSON.stringify({ type: 'session:update', session: publicSession(session) })
  for (const socket of clients) {
    if (!socket.destroyed)
      writeWsFrame(socket, payload)
  }
}

function connectWebSocket(req, socket) {
  const url = new URL(req.url || '/', `http://${req.headers.host}`)
  const sessionId = url.searchParams.get('sessionId') || ''
  const session = getSession(sessionId)
  if (!session) {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n')
    socket.destroy()
    return
  }

  const key = req.headers['sec-websocket-key']
  if (!key) {
    socket.write('HTTP/1.1 400 Bad Request\r\n\r\n')
    socket.destroy()
    return
  }

  const accept = crypto
    .createHash('sha1')
    .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest('base64')

  socket.write([
    'HTTP/1.1 101 Switching Protocols',
    'Upgrade: websocket',
    'Connection: Upgrade',
    `Sec-WebSocket-Accept: ${accept}`,
    '\r\n',
  ].join('\r\n'))

  const clients = wsClients.get(sessionId) ?? new Set()
  clients.add(socket)
  wsClients.set(sessionId, clients)
  setParticipantCount(sessionId, clients.size)
  broadcast(sessionId)

  socket.on('close', () => {
    clients.delete(socket)
    setParticipantCount(sessionId, clients.size)
    broadcast(sessionId)
  })
  socket.on('end', () => {
    clients.delete(socket)
    setParticipantCount(sessionId, clients.size)
    broadcast(sessionId)
  })
  socket.on('error', () => {
    clients.delete(socket)
    setParticipantCount(sessionId, clients.size)
  })
}

function renderJoinPage(session) {
  const state = JSON.stringify(publicSession(session)).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Glyde Live ${session.joinCode}</title>
  <style>
    :root { color-scheme: light; font-family: Inter, Helvetica, Arial, sans-serif; color: #0A0D31; background: #F5F5F5; }
    body { margin: 0; padding: 32px; }
    main { max-width: 720px; margin: 0 auto; }
    header { margin-bottom: 24px; }
    .eyebrow { color: #010ED0; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    h1 { margin: 8px 0; font-size: clamp(34px, 7vw, 56px); line-height: 1; letter-spacing: -1px; }
    .card { background: white; border: 1px solid rgba(0,0,0,.14); border-radius: 24px; padding: 22px; box-shadow: 0 24px 60px rgba(0,0,0,.08); }
    .poll { display: grid; gap: 12px; margin-top: 18px; }
    button { width: 100%; border: 1px solid rgba(0,0,0,.14); border-radius: 16px; background: white; color: #0A0D31; padding: 14px 16px; font: inherit; font-weight: 700; text-align: left; cursor: pointer; }
    button:hover, button.is-selected { border-color: #010ED0; background: #DEE0FF; }
    .muted { color: #5F6567; }
    .status { margin-top: 16px; color: #5F6567; }
  </style>
</head>
<body>
  <main>
    <header>
      <div class="eyebrow">Glyde live session</div>
      <h1>Join code ${session.joinCode}</h1>
      <p class="muted">Vote when the presenter opens a poll.</p>
    </header>
    <section class="card" id="app"></section>
  </main>
  <script>
    const initialState = ${state};
    const participantId = localStorage.getItem('glydeParticipantId') || crypto.randomUUID();
    localStorage.setItem('glydeParticipantId', participantId);
    let session = initialState;
    let selected = {};

    function escapeHtml(value) {
      return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll(String.fromCharCode(39), '&#39;');
    }

    function render() {
      const root = document.querySelector('#app');
      const polls = Object.values(session.polls || {});
      if (!polls.length) {
        root.innerHTML = '<h2>Waiting for a poll</h2><p class="muted">You are connected. The options will appear here when the presenter reaches a live poll.</p>';
        return;
      }

      root.innerHTML = polls.map(poll => {
        const pollId = escapeHtml(poll.pollId);
        const totalVotes = Number(poll.totalVotes) || 0;
        const buttons = poll.options.map((option, index) => '<button data-poll="' + pollId + '" data-index="' + index + '" class="' + (selected[poll.pollId] === index ? 'is-selected' : '') + '">' + escapeHtml(option) + '</button>').join('');
        return '<article><div class="eyebrow">live poll</div><h2>' + pollId + '</h2><div class="poll">' + buttons + '</div><p class="status">' + totalVotes + ' vote' + (totalVotes === 1 ? '' : 's') + ' submitted</p></article>';
      }).join('');

      root.querySelectorAll('button[data-poll]').forEach(button => {
        button.addEventListener('click', async () => {
          const pollId = button.dataset.poll;
          const optionIndex = Number(button.dataset.index);
          selected[pollId] = optionIndex;
          render();
          await fetch('/api/sessions/' + session.sessionId + '/polls/' + pollId + '/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ optionIndex, participantId })
          });
        });
      });
    }

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(protocol + '//' + location.host + '/ws?sessionId=' + session.sessionId);
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.type === 'session:update') {
        session = message.session;
        render();
      }
    });
    render();
  </script>
</body>
</html>`
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`)
  const method = req.method || 'GET'
  const pathname = url.pathname

  if (method === 'OPTIONS') {
    sendJson(res, 204, {})
    return
  }

  if (method === 'GET' && (pathname === '/' || pathname === '/health' || pathname === '/api/health')) {
    sendJson(res, 200, { ok: true, name: 'Glyde session server' })
    return
  }

  if (method === 'POST' && pathname === '/api/sessions') {
    const session = createSession()
    broadcast(session.sessionId)
    sendJson(res, 201, publicSession(session))
    return
  }

  const sessionMatch = pathname.match(/^\/api\/sessions\/([^/]+)$/)
  if (method === 'GET' && sessionMatch) {
    const session = getSession(sessionMatch[1])
    if (!session) {
      notFound(res)
      return
    }
    sendJson(res, 200, publicSession(session))
    return
  }

  const pollRegisterMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/polls\/([^/]+)$/)
  if (method === 'POST' && pollRegisterMatch) {
    const body = await readJson(req)
    const poll = ensurePoll(pollRegisterMatch[1], pollRegisterMatch[2], body.options)
    if (!poll) {
      notFound(res)
      return
    }
    broadcast(pollRegisterMatch[1])
    sendJson(res, 200, poll)
    return
  }

  const voteMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/polls\/([^/]+)\/vote$/)
  if (method === 'POST' && voteMatch) {
    const body = await readJson(req)
    const poll = vote(voteMatch[1], voteMatch[2], body.optionIndex, body.options)
    if (!poll) {
      sendJson(res, 400, { error: 'Invalid session, poll, or optionIndex' })
      return
    }
    broadcast(voteMatch[1])
    sendJson(res, 200, poll)
    return
  }

  const revealMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/polls\/([^/]+)\/reveal$/)
  if (method === 'POST' && revealMatch) {
    const body = await readJson(req)
    const poll = setReveal(revealMatch[1], revealMatch[2], body.revealed, body.options)
    if (!poll) {
      notFound(res)
      return
    }
    broadcast(revealMatch[1])
    sendJson(res, 200, poll)
    return
  }

  const joinMatch = pathname.match(/^\/join\/([^/]+)$/)
  if (method === 'GET' && joinMatch) {
    const session = getSessionByJoinCode(joinMatch[1])
    if (!session) {
      sendHtml(res, 404, '<!doctype html><title>Session not found</title><h1>Session not found</h1>')
      return
    }
    sendHtml(res, 200, renderJoinPage(session))
    return
  }

  notFound(res)
})

server.on('upgrade', (req, socket) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`)
  if (url.pathname !== '/ws') {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n')
    socket.destroy()
    return
  }
  connectWebSocket(req, socket)
})

server.listen(port, () => {
  console.log(`Glyde session server listening on http://localhost:${port}`)
})
