import crypto from 'node:crypto'

/** @typedef {import('./types.ts').PollState} PollState */
/** @typedef {import('./types.ts').SessionState} SessionState */

/** @type {Map<string, SessionState>} */
const sessions = new Map()

/** @type {Map<string, string>} */
const joinCodes = new Map()

function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`
}

function createJoinCode() {
  let code = ''
  do {
    code = crypto.randomBytes(3).toString('hex').toUpperCase()
  } while (joinCodes.has(code))
  return code
}

export function createSession() {
  const sessionId = createId('sess')
  const joinCode = createJoinCode()
  const session = {
    sessionId,
    joinCode,
    polls: {},
    participantCount: 0,
    createdAt: new Date().toISOString(),
  }
  sessions.set(sessionId, session)
  joinCodes.set(joinCode, sessionId)
  return session
}

export function getSession(sessionId) {
  return sessions.get(sessionId) ?? null
}

export function getSessionByJoinCode(joinCode) {
  const sessionId = joinCodes.get(String(joinCode || '').toUpperCase())
  return sessionId ? getSession(sessionId) : null
}

export function setParticipantCount(sessionId, count) {
  const session = getSession(sessionId)
  if (session)
    session.participantCount = count
  return session
}

export function ensurePoll(sessionId, pollId, options = []) {
  const session = getSession(sessionId)
  if (!session)
    return null

  const normalizedOptions = Array.isArray(options) ? options.map(String) : []
  const existing = session.polls[pollId]
  if (existing) {
    if (normalizedOptions.length && normalizedOptions.length !== existing.options.length) {
      existing.options = normalizedOptions
      existing.counts = normalizedOptions.map((_, index) => existing.counts[index] ?? 0)
      existing.totalVotes = existing.counts.reduce((sum, count) => sum + count, 0)
    }
    else if (normalizedOptions.length && existing.options.length === 0) {
      existing.options = normalizedOptions
      existing.counts = normalizedOptions.map(() => 0)
    }
    return existing
  }

  const poll = {
    pollId,
    options: normalizedOptions,
    counts: normalizedOptions.map(() => 0),
    revealed: false,
    totalVotes: 0,
  }
  session.polls[pollId] = poll
  return poll
}

export function vote(sessionId, pollId, optionIndex, options = []) {
  const poll = ensurePoll(sessionId, pollId, options)
  if (!poll)
    return null

  const index = Number(optionIndex)
  if (!Number.isInteger(index) || index < 0)
    return null

  while (poll.counts.length <= index) {
    poll.counts.push(0)
    poll.options.push(`Option ${poll.counts.length}`)
  }

  poll.counts[index] += 1
  poll.totalVotes = poll.counts.reduce((sum, count) => sum + count, 0)
  return poll
}

export function setReveal(sessionId, pollId, revealed, options = []) {
  const poll = ensurePoll(sessionId, pollId, options)
  if (!poll)
    return null

  poll.revealed = Boolean(revealed)
  return poll
}
