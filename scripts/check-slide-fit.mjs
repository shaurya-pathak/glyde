import { spawn } from 'node:child_process'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright-core'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const args = process.argv.slice(2)
function argValue(name, fallback) {
  const index = args.indexOf(name)
  if (index === -1)
    return fallback
  return args[index + 1] || fallback
}

const distDir = path.resolve(projectRoot, argValue('--dist', 'dist'))
const artifactDir = path.join(projectRoot, 'output', 'playwright')
const port = 4173
const baseUrl = `http://127.0.0.1:${port}`
const tolerance = 2

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

async function ensureArtifacts() {
  await fsp.mkdir(artifactDir, { recursive: true })
}

function runCommand(cmd, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: false,
      ...options,
    })

    child.on('exit', (code) => {
      if (code === 0)
        resolve()
      else
        reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code ?? 'unknown'}`))
    })

    child.on('error', reject)
  })
}

async function buildSlides() {
  await runCommand('npm', ['run', 'build', '--', '--base', '/'])
}

function createSpaServer() {
  return http.createServer(async (req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
    const normalizedPath = urlPath === '/' ? '/index.html' : urlPath
    const requested = path.normalize(normalizedPath).replace(/^(\.\.[/\\])+/, '')
    const filePath = path.join(distDir, requested)

    let finalPath = filePath
    try {
      const stat = await fsp.stat(finalPath)
      if (stat.isDirectory())
        finalPath = path.join(finalPath, 'index.html')
    }
    catch {
      finalPath = path.join(distDir, 'index.html')
    }

    try {
      const ext = path.extname(finalPath)
      const contentType = mimeTypes[ext] || 'application/octet-stream'
      const stream = fs.createReadStream(finalPath)
      res.writeHead(200, { 'Content-Type': contentType })
      stream.pipe(res)
    }
    catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not found')
    }
  })
}

function startServer() {
  const server = createSpaServer()
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

function chromeExecutablePath() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Arc.app/Contents/MacOS/Arc',
  ].filter(Boolean)

  const match = candidates.find(candidate => fs.existsSync(candidate))
  if (!match) {
    throw new Error(
      'No Chrome-compatible browser executable found. Set CHROME_PATH to a local Chrome or Chromium binary.'
    )
  }
  return match
}

async function discoverSlideCount(page) {
  await page.goto(`${baseUrl}/1`, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => {
    return [...document.querySelectorAll('.slidev-layout')].some((node) => {
      const rect = node.getBoundingClientRect()
      const style = getComputedStyle(node)
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden'
    })
  })
  await page.evaluate(async () => {
    if (document.fonts?.ready)
      await document.fonts.ready
  })

  const count = await page.evaluate(() => {
    const text = document.body.innerText
    const matches = [...text.matchAll(/\b(\d+)\s*\/\s*(\d+)\b/g)]
    const navMatch = matches.find(match => match[1] === '1')
    return navMatch ? Number(navMatch[2]) : null
  })

  if (!count || Number.isNaN(count))
    throw new Error('Unable to determine slide count from the rendered Slidev deck.')

  return count
}

function padSlideNumber(value) {
  return String(value).padStart(2, '0')
}

async function waitForSlide(page, slideNo) {
  await page.goto(`${baseUrl}/${slideNo}`, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => {
    return [...document.querySelectorAll('.slidev-layout')].some((node) => {
      const rect = node.getBoundingClientRect()
      const style = getComputedStyle(node)
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden'
    })
  })
  await page.evaluate(async () => {
    if (document.fonts?.ready)
      await document.fonts.ready
  })
  await page.waitForTimeout(150)
}

async function markActiveRoot(page) {
  await page.evaluate(() => {
    const candidates = [...document.querySelectorAll('.slidev-layout')]
      .map((node) => {
        const rect = node.getBoundingClientRect()
        const style = getComputedStyle(node)
        const visible =
          rect.width > 0
          && rect.height > 0
          && style.display !== 'none'
          && style.visibility !== 'hidden'
          && Number(style.opacity) !== 0
        return { node, rect, visible, area: rect.width * rect.height }
      })
      .filter(candidate => candidate.visible)
      .sort((left, right) => right.area - left.area)

    document.querySelectorAll('[data-fit-root="active"]').forEach(node => node.removeAttribute('data-fit-root'))
    candidates[0]?.node?.setAttribute('data-fit-root', 'active')
  })
}

async function expandStepReveals(page) {
  await markActiveRoot(page)
  const buttons = page.locator('[data-fit-root="active"] .step-reveal__action--primary')
  const count = await buttons.count()

  for (let index = 0; index < count; index += 1) {
    const button = buttons.nth(index)
    for (let clicks = 0; clicks < 12; clicks += 1) {
      if (await button.isDisabled())
        break
      await button.click({ force: true })
      await page.waitForTimeout(80)
    }
  }
}

async function collectSlideIssues(page, stateLabel) {
  const result = await page.evaluate(({ tolerancePx, state }) => {
    function getActiveRoot() {
      const candidates = [...document.querySelectorAll('.slidev-layout')]
        .map((node) => {
          const rect = node.getBoundingClientRect()
          const style = getComputedStyle(node)
          const visible =
            rect.width > 0
            && rect.height > 0
            && style.display !== 'none'
            && style.visibility !== 'hidden'
            && Number(style.opacity) !== 0
          return { node, rect, visible, area: rect.width * rect.height }
        })
        .filter(candidate => candidate.visible)
        .sort((left, right) => right.area - left.area)

      return candidates[0]?.node ?? null
    }

    const root = getActiveRoot()
    if (!root) {
      return {
        title: 'Unknown slide',
        issues: [{ selector: '.slidev-layout', reason: 'Slide root not found' }],
      }
    }

    const rootRect = root.getBoundingClientRect()
    const issues = []
    const seen = new Set()
    const overflowAncestors = []

    function clipsOverflow(value) {
      return ['auto', 'hidden', 'clip', 'scroll'].includes(value)
    }

    function intersectRects(base, clip, axes) {
      const next = { ...base }

      if (axes.x) {
        next.left = Math.max(next.left, clip.left)
        next.right = Math.min(next.right, clip.right)
      }

      if (axes.y) {
        next.top = Math.max(next.top, clip.top)
        next.bottom = Math.min(next.bottom, clip.bottom)
      }

      next.width = Math.max(0, next.right - next.left)
      next.height = Math.max(0, next.bottom - next.top)
      return next
    }

    function effectiveVisibleRect(node, rect) {
      let visibleRect = {
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      }

      let current = node.parentElement
      while (current) {
        const style = getComputedStyle(current)
        const axes = {
          x: clipsOverflow(style.overflowX),
          y: clipsOverflow(style.overflowY),
        }

        if (axes.x || axes.y)
          visibleRect = intersectRects(visibleRect, current.getBoundingClientRect(), axes)

        if (!visibleRect.width || !visibleRect.height)
          return visibleRect

        if (current === root)
          break
        current = current.parentElement
      }

      return visibleRect
    }

    function selectorFor(node) {
      const parts = []
      let current = node
      while (current && current !== root) {
        const tag = current.tagName.toLowerCase()
        const classes = [...current.classList]
          .filter(name => !name.startsWith('v-'))
          .slice(0, 2)
          .map(name => `.${name}`)
          .join('')
        const siblings = current.parentElement
          ? [...current.parentElement.children].filter(child => child.tagName === current.tagName)
          : []
        const needsNth = siblings.length > 1
        const nth = needsNth ? `:nth-of-type(${siblings.indexOf(current) + 1})` : ''
        parts.unshift(`${tag}${classes}${nth}`)
        current = current.parentElement
      }
      return ['.slidev-layout', ...parts].join(' > ')
    }

    function visible(rect, style) {
      if (!rect.width || !rect.height)
        return false
      if (style.display === 'none' || style.visibility === 'hidden')
        return false
      if (Number(style.opacity) === 0)
        return false
      return true
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (!(node instanceof HTMLElement))
        continue

      const style = getComputedStyle(node)
      const rect = node.getBoundingClientRect()
      if (!visible(rect, style))
        continue

      const visibleRect = effectiveVisibleRect(node, rect)
      if (!visibleRect.width || !visibleRect.height)
        continue

      if (overflowAncestors.some(ancestor => ancestor.contains(node)))
        continue

      const delta = {
        top: Math.max(0, rootRect.top - visibleRect.top),
        right: Math.max(0, visibleRect.right - rootRect.right),
        bottom: Math.max(0, visibleRect.bottom - rootRect.bottom),
        left: Math.max(0, rootRect.left - visibleRect.left),
      }

      const exceeds = Object.entries(delta)
        .filter(([, value]) => value > tolerancePx)
        .map(([edge, value]) => `${edge}:${value.toFixed(1)}px`)

      if (!exceeds.length)
        continue

      const selector = selectorFor(node)
      if (seen.has(selector))
        continue
      seen.add(selector)
      overflowAncestors.push(node)

      issues.push({
        selector,
        reason: `Element exceeds slide bounds (${exceeds.join(', ')})`,
        text: (node.innerText || node.textContent || '').trim().slice(0, 120),
      })
    }

    if (root.scrollHeight - root.clientHeight > tolerancePx) {
      issues.push({
        selector: '.slidev-layout',
        reason: `[${state}] Slide root scrollHeight exceeds clientHeight by ${(root.scrollHeight - root.clientHeight).toFixed(1)}px`,
      })
    }

    if (root.scrollWidth - root.clientWidth > tolerancePx) {
      issues.push({
        selector: '.slidev-layout',
        reason: `[${state}] Slide root scrollWidth exceeds clientWidth by ${(root.scrollWidth - root.clientWidth).toFixed(1)}px`,
      })
    }

    const trimmedIssues = issues.slice(0, 12).map(issue => {
      if (issue.reason.startsWith('['))
        return issue
      return { ...issue, reason: `[${state}] ${issue.reason}` }
    })

    const title =
      root.querySelector('h1, h2, h3')?.textContent?.trim()
      || document.title
      || `Slide ${location.pathname.replace('/', '')}`

    return { title, issues: trimmedIssues }
  }, { tolerancePx: tolerance, state: stateLabel })

  return result
}

async function inspectSlide(page, slideNo) {
  await waitForSlide(page, slideNo)

  const baseResult = await collectSlideIssues(page, 'base')
  const combined = {
    title: baseResult.title,
    issues: [...baseResult.issues],
  }

  await expandStepReveals(page)
  await page.waitForTimeout(120)
  const revealResult = await collectSlideIssues(page, 'step-reveal:max')
  combined.issues.push(...revealResult.issues)
  combined.issues = combined.issues.slice(0, 12)

  if (combined.issues.length) {
    const screenshotPath = path.join(artifactDir, `fit-check-slide-${padSlideNumber(slideNo)}.png`)
    await page.screenshot({ path: screenshotPath, type: 'png', scale: 'css' })
    combined.screenshotPath = screenshotPath
  }

  return combined
}

async function main() {
  const skipBuild = args.includes('--skip-build')
  await ensureArtifacts()
  if (!skipBuild)
    await buildSlides()

  const server = await startServer()
  let browser

  try {
    browser = await chromium.launch({
      executablePath: chromeExecutablePath(),
      headless: true,
    })

    const page = await browser.newPage({
      viewport: { width: 2048, height: 1364 },
      deviceScaleFactor: 1,
    })

    const slideCount = await discoverSlideCount(page)
    const failures = []

    for (let slideNo = 1; slideNo <= slideCount; slideNo += 1) {
      const inspection = await inspectSlide(page, slideNo)
      if (inspection.issues.length)
        failures.push({ slideNo, ...inspection })
    }

    if (!failures.length) {
      console.log(`Fit check passed. ${slideCount} slides inspected with no overflow issues.`)
      return
    }

    console.error(`Fit check found ${failures.length} slide(s) with overflow issues:`)
    for (const failure of failures) {
      console.error(`\nSlide ${failure.slideNo}: ${failure.title}`)
      for (const issue of failure.issues) {
        console.error(`- ${issue.reason}`)
        console.error(`  selector: ${issue.selector}`)
        if (issue.text)
          console.error(`  text: ${issue.text}`)
      }
      if (failure.screenshotPath)
        console.error(`  screenshot: ${failure.screenshotPath}`)
    }

    process.exitCode = 1
  }
  finally {
    await browser?.close()
    await new Promise(resolve => server.close(resolve))
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
