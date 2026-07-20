import fsp from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const productRoot = path.join(projectRoot, 'product')

function parseArgs(argv) {
  const args = {
    audience: null,
    brief: 'Create a short interactive product demo deck for Glyde.',
    deliveryMode: null,
    input: null,
    slug: 'demo',
    theme: path.join('product', 'theme', 'theme.json'),
  }

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index]
    if (value === '--audience')
      args.audience = argv[index += 1] || null
    else if (value === '--brief')
      args.brief = argv[index += 1] || args.brief
    else if (value === '--delivery' || value === '--delivery-mode')
      args.deliveryMode = argv[index += 1] || null
    else if (value === '--input')
      args.input = argv[index += 1] || null
    else if (value === '--slug')
      args.slug = argv[index += 1] || args.slug
    else if (value === '--theme')
      args.theme = argv[index += 1] || args.theme
  }

  args.slug = slugify(args.slug)
  return args
}

function slugify(value) {
  return String(value || 'demo')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'demo'
}

async function readJson(filePath) {
  return JSON.parse(await fsp.readFile(filePath, 'utf8'))
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function escapeYaml(value) {
  return String(value ?? '').replaceAll('"', '\\"')
}

function vueProp(value) {
  return JSON.stringify(value ?? null).replaceAll("'", '&#39;')
}

function encodedJson(value) {
  return Buffer.from(JSON.stringify(value ?? null), 'utf8').toString('base64')
}

function titleFromBrief(brief) {
  const named = brief.match(/for\s+([^,.]+)(?:,|\.)?/i)?.[1]
  if (named)
    return named.trim().replace(/^a tool that\s+/i, '')
  return 'Glyde Interactive Demo'
}

function deckFromBrief(brief, intent) {
  return {
    title: titleFromBrief(brief),
    author: 'Glyde',
    audience: intent.audience,
    deliveryMode: intent.deliveryMode,
    description: brief,
    slides: [
      {
        type: 'title',
        eyebrow: 'web-native presentation system',
        title: titleFromBrief(brief),
        body: brief,
        pills: [intent.deliveryMode === 'presented' ? 'Speaker-led' : 'Self-guided', 'Persistent objects', 'Editable Slidev'],
      },
      {
        type: 'cards',
        title: 'Three Quality Levers',
        cards: [
          {
            eyebrow: 'intent',
            title: 'Audience before outline',
            body: 'Vocabulary, density, and evidence follow the people making the decision.',
          },
          {
            eyebrow: 'visuals',
            title: 'Evidence carries the claim',
            body: 'Charts, diagrams, product UI, and live components replace walls of explanation.',
          },
          {
            eyebrow: 'continuity',
            title: 'Objects survive the cut',
            body: 'A single global layer keeps live DOM or WebGL state while the story advances.',
          },
        ],
      },
      {
        type: 'evidenceChart',
        title: 'Copy budget follows delivery mode',
        takeaway: intent.deliveryMode === 'presented'
          ? 'Speaker-led slides target 65 or fewer visible words.'
          : 'Self-guided slides can carry context while staying below 100 visible words.',
        unit: ' words',
        source: 'Glyde presentation quality contract',
        data: [
          { label: 'Presented', value: 65, color: '#3057D5' },
          { label: 'Viewed', value: 100, color: '#8B5CF6' },
        ],
      },
      {
        type: 'steps',
        title: 'Authoring Sequence',
        stepTitle: 'From intent to deck',
        steps: [
          { label: 'Frame', body: 'Confirm audience, delivery mode, evidence, and desired decision.' },
          { label: 'Compose', body: 'Choose the visual form before adding supporting copy.' },
          { label: 'Edit', body: 'Remove repetition, test motion, and verify every source.' },
        ],
      },
      {
        type: 'poll',
        title: 'Choose the Next Proof',
        promptTitle: 'Which capability should we inspect?',
        promptBody: 'Audience input changes the next beat of the live demo.',
        pollId: 'glyde-mvp-priority',
        question: 'Which capability should we inspect?',
        options: [
          'Audience-aware planning',
          'Persistent object transitions',
          'Visual quality checks',
        ],
      },
      {
        type: 'closing',
        title: 'A Clearer Quality Bar',
        body: 'Glyde keeps Slidev editable while enforcing stronger intent, evidence, visuals, and continuity.',
        bullets: [
          'Ask audience and delivery mode first',
          'Use sourced visuals to carry the argument',
          'Keep meaningful objects alive across slides',
        ],
      },
    ],
  }
}

function normalizeDeliveryMode(value) {
  const normalized = String(value || '').trim().toLowerCase()
  if (normalized === 'presented' || normalized === 'viewed')
    return normalized
  throw new Error('Deck deliveryMode must be either "presented" or "viewed".')
}

function normalizeDeck(deck, fallbackBrief, intent = {}) {
  const audience = String(deck?.audience || intent.audience || '').trim()
  if (!audience)
    throw new Error('Deck audience is required. Add it to the input JSON or pass --audience.')
  const deliveryMode = normalizeDeliveryMode(deck?.deliveryMode || intent.deliveryMode)

  const normalized = deck || deckFromBrief(fallbackBrief, { audience, deliveryMode })
  if (!Array.isArray(normalized.slides) || normalized.slides.length === 0)
    throw new Error('Deck JSON must include a non-empty slides array.')

  return {
    title: normalized.title || titleFromBrief(fallbackBrief),
    author: normalized.author || 'Glyde',
    audience,
    deliveryMode,
    description: normalized.description || fallbackBrief,
    slides: normalized.slides,
  }
}

function frontmatter(deck) {
  return `---
theme: default
title: "${escapeYaml(deck.title)}"
titleTemplate: '%s'
author: "${escapeYaml(deck.author)}"
glydeAudience: "${escapeYaml(deck.audience)}"
glydeDeliveryMode: "${escapeYaml(deck.deliveryMode)}"
download: false
fonts:
  sans: Inter
  mono: IBM Plex Mono
drawings:
  enabled: true
defaults:
  transition: slide-left
  layout: default
---`
}

function styleBlock(theme) {
  const primary = theme.colors.primary
  const surface = theme.colors.surface
  const text = theme.colors.text
  const muted = theme.colors.muted
  const accent = theme.colors.surfaceAccent

  return `<style>
:root {
  --glyde-primary: ${primary};
  --glyde-surface: ${surface};
  --glyde-text: ${text};
  --glyde-muted: ${muted};
  --glyde-accent: ${accent};
}
.glyde-slide {
  color: var(--glyde-text);
  box-sizing: border-box;
}
.glyde-title-slide {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 2rem;
  align-items: center;
  height: 100%;
  padding: 2.4rem 3rem;
}
.glyde-title-slide h1 {
  font-size: 3.15rem;
  line-height: 0.98;
  margin: 0 0 1.25rem;
}
.glyde-title-slide h2 {
  font-size: 1.8rem;
  line-height: 1.08;
}
.glyde-title-slide p {
  font-size: 1rem;
  line-height: 1.38;
}
.glyde-eyebrow {
  color: var(--glyde-primary);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.glyde-card {
  background: var(--glyde-surface);
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 16px;
  padding: 1.25rem;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.1);
}
.glyde-pill {
  display: inline-flex;
  border-radius: 999px;
  background: var(--glyde-primary);
  color: white;
  padding: 0.55rem 0.85rem;
  font-weight: 800;
}
.glyde-equation {
  font-family: "IBM Plex Mono", ui-monospace, monospace;
  font-size: 2.45rem;
  line-height: 1;
}
.glyde-equation-proof {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.glyde-equation-proof h1 {
  font-size: 2.45rem;
  line-height: 1;
  margin: 0 0 1rem;
}
.glyde-equation-proof__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.74fr) minmax(0, 1.26fr);
  gap: 1.15rem;
  align-items: stretch;
  min-height: 0;
  flex: 1;
}
.glyde-equation-proof .glyde-card {
  align-self: start;
  padding: 1rem;
}
.glyde-equation-proof .equation-strip {
  gap: 0.55rem;
}
.glyde-equation-proof .equation-pill {
  font-size: 0.78rem;
  padding: 0.42rem 0.62rem;
}
.glyde-equation-proof .desmos-shell__header {
  padding: 0.72rem 0.85rem 0.45rem;
}
.glyde-equation-proof .desmos-shell__header h3 {
  font-size: 1.28rem;
}
.glyde-equation-proof .desmos-shell__header p {
  font-size: 0.82rem;
  line-height: 1.25;
}
.glyde-equation-proof .desmos-shell__reset {
  padding: 0.45rem 0.75rem;
  font-size: 0.82rem;
}
.glyde-equation-proof .desmos-shell__frame {
  margin: 0 0.85rem 0.85rem;
  border-radius: 0.8rem;
}
.glyde-steps-proof {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.glyde-steps-proof h1 {
  font-size: 2.3rem;
  line-height: 1;
  margin: 0 0 1rem;
}
.glyde-steps-proof__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 1rem;
  min-height: 0;
}
.glyde-steps-proof .step-reveal__header {
  padding: 0.65rem 0.8rem 0.25rem;
}
.glyde-steps-proof .step-reveal__header h3 {
  font-size: 1.25rem;
}
.glyde-steps-proof .step-reveal__list {
  gap: 0.42rem;
  padding: 0 0.75rem 0.55rem;
}
.glyde-steps-proof .step-reveal__card {
  grid-template-columns: 1.65rem 1fr;
  gap: 0.55rem;
  padding: 0.52rem 0.62rem;
}
.glyde-steps-proof .step-reveal__index {
  width: 1.55rem;
  height: 1.55rem;
  font-size: 0.8rem;
}
.glyde-steps-proof .step-reveal__card h4 {
  font-size: 0.86rem;
}
.glyde-steps-proof .step-reveal__card p {
  font-size: 0.76rem;
  line-height: 1.18;
}
.glyde-steps-proof .step-reveal__actions {
  padding: 0 0.75rem 0.62rem;
}
</style>`
}

function slideDivider(slide) {
  const transition = slide.transition ? `\ntransition: ${slide.transition}` : ''
  return `---
class: ${slide.className || 'px-12 py-10 glyde-slide'}${transition}
---`
}

function renderTitle(slide) {
  const pills = (slide.pills || [])
    .map((pill) => `<span class="glyde-pill">${escapeHtml(pill)}</span>`)
    .join('\n      ')

  return `<section class="glyde-slide glyde-title-slide">
  <div>
    <p class="glyde-eyebrow">${escapeHtml(slide.eyebrow || 'presentation brief')}</p>
    <h1>${escapeHtml(slide.title)}</h1>
    <p>${escapeHtml(slide.body || '')}</p>
    <div class="flex gap-3 mt-7 flex-wrap">
      ${pills}
    </div>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.proofEyebrow || 'runtime evidence')}</p>
    <h2 class="!mt-2">${escapeHtml(slide.proofTitle || 'One editable source, full web capability.')}</h2>
    <p class="!mb-0">${escapeHtml(slide.proofBody || 'Slidev renders the markdown, Vue components, charts, and live interactions directly.')}</p>
  </div>
</section>`
}

function renderCards(slide) {
  const columnClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
  }[Math.min(Math.max((slide.cards || []).length, 1), 3)]
  const cards = (slide.cards || [])
    .map((card) => `  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(card.eyebrow || '')}</p>
    <h3>${escapeHtml(card.title || '')}</h3>
    <p>${escapeHtml(card.body || '')}</p>
  </div>`)
    .join('\n')

  return `# ${escapeHtml(slide.title || 'Overview')}

<div class="grid ${columnClass} gap-5 mt-8">
${cards}
</div>`
}

function renderSteps(slide) {
  return `<section class="glyde-steps-proof">
  <h1>${escapeHtml(slide.title || 'Guided Reveal')}</h1>
  <div class="glyde-steps-proof__grid">
  <StepReveal
    title="${escapeHtml(slide.stepTitle || slide.title || 'Steps')}"
    :steps='${vueProp(slide.steps || [])}'
  ></StepReveal>
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.sideEyebrow || 'implementation note')}</p>
    <h3>${escapeHtml(slide.sideTitle || 'The interaction is a normal Vue component.')}</h3>
    <p>${escapeHtml(slide.sideBody || 'The generated markdown can pass structured props into trusted components.')}</p>
  </div>
  </div>
</section>`
}

function renderViteShowcase(slide) {
  return `<ViteShowcase
  eyebrow="${escapeHtml(slide.eyebrow || 'Vite + Vue proof')}"
  title="${escapeHtml(slide.title || 'Interactive presentation system')}"
  :scenarios='${vueProp(slide.scenarios || [])}'
></ViteShowcase>`
}

function renderIPhoneSpin(slide) {
  const autoRotateProp = slide.autoRotate === false ? ' :auto-rotate="false"' : ''
  const modeProp = slide.mode ? ` mode="${escapeHtml(slide.mode)}"` : ''
  const activeProp = slide.activeId ? ` active-id="${escapeHtml(slide.activeId)}"` : ''
  return `<i-phone-spin eyebrow="${escapeHtml(slide.eyebrow || 'Three.js in Slidev')}" title="${escapeHtml(slide.title || 'iPhone component tour')}" body="${escapeHtml(slide.body || '')}" highlights-json="${encodedJson(slide.highlights || [])}"${activeProp}${modeProp}${autoRotateProp} />`
}

function renderIPhoneKeynote(slide) {
  const highlight = (slide.highlights || [])[0] || {}
  return `<section class="iphone-keynote-slide">
  <div class="iphone-keynote-slide__copy">
    <p class="iphone-keynote-slide__eyebrow">${escapeHtml(slide.eyebrow || '')}</p>
    <h1>${escapeHtml(slide.title || '')}</h1>
    <p>${escapeHtml(slide.body || '')}</p>
  </div>
  <aside class="iphone-keynote-slide__panel">
    <p class="iphone-keynote-slide__eyebrow">Active component</p>
    <h2>${escapeHtml(highlight.label || '')}</h2>
    <p>${escapeHtml(highlight.detail || '')}</p>
  </aside>
</section>`
}

function renderEquation(slide) {
  return `<section class="glyde-equation-proof">
  <h1>${escapeHtml(slide.title || 'Interactive Equation')}</h1>
  <div class="glyde-equation-proof__grid">
    <div class="glyde-card">
      <p class="glyde-eyebrow">${escapeHtml(slide.eyebrow || 'interactive evidence')}</p>
      <div class="glyde-equation">${escapeHtml(slide.equation || 'y = mx + b')}</div>
      <p class="!mt-4">${escapeHtml(slide.body || 'Change the slope and intercept, then watch the graph update inside the deck.')}</p>
      <div class="equation-strip mt-5">
        ${(slide.pills || ['m controls steepness', 'b shifts vertically']).map((pill) => `<span class="equation-pill">${escapeHtml(pill)}</span>`).join('\n        ')}
      </div>
    </div>
    <DesmosEmbed title="${escapeHtml(slide.graphTitle || 'Linear function explorer')}" subtitle="${escapeHtml(slide.graphSubtitle || 'Use the sliders to explore the equation.')}" preset="${escapeHtml(slide.preset || 'linear')}" :height="${Number(slide.height || 292)}" :show-footer="false" ${slide.lockViewport ? 'lock-viewport' : ''} />
  </div>
</section>`
}

function renderEvidenceChart(slide) {
  return `<section class="glyde-slide px-10 py-8">
  <EvidenceChart
    title="${escapeHtml(slide.title || 'Evidence')}"
    takeaway="${escapeHtml(slide.takeaway || '')}"
    unit="${escapeHtml(slide.unit || '')}"
    source="${escapeHtml(slide.source || '')}"
    :data='${vueProp(slide.data || [])}'
  />
</section>`
}

function renderPoll(slide) {
  return `# ${escapeHtml(slide.title || 'Live Check')}

<div class="grid grid-cols-[0.9fr_1.1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.eyebrow || 'audience signal')}</p>
    <h3>${escapeHtml(slide.promptTitle || slide.question || '')}</h3>
    <p>${escapeHtml(slide.promptBody || 'Use the join page to vote, then reveal the result in this deck.')}</p>
  </div>
  <QuickPoll
    poll-id="${escapeHtml(slide.pollId || 'generated-poll')}"
    question="${escapeHtml(slide.question || 'What should we discuss next?')}"
    :options='${vueProp(slide.options || [])}'
    live
  ></QuickPoll>
</div>`
}

function renderClosing(slide) {
  const bullets = (slide.bullets || [])
    .map((bullet) => `<li>${escapeHtml(bullet)}</li>`)
    .join('\n      ')

  return `# ${escapeHtml(slide.title || 'Closing')}

<div class="grid grid-cols-[1fr_1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.eyebrow || 'takeaway')}</p>
    <h3>${escapeHtml(slide.heading || 'The deck is native Slidev.')}</h3>
    <p>${escapeHtml(slide.body || '')}</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.listEyebrow || 'ready to show')}</p>
    <ul>
      ${bullets}
    </ul>
  </div>
</div>`
}

function renderSlide(slide, index) {
  const body = (() => {
    if (slide.type === 'title')
      return renderTitle(slide)
    if (slide.type === 'cards')
      return renderCards(slide)
    if (slide.type === 'steps')
      return renderSteps(slide)
    if (slide.type === 'equation')
      return renderEquation(slide)
    if (slide.type === 'evidenceChart')
      return renderEvidenceChart(slide)
    if (slide.type === 'viteShowcase')
      return renderViteShowcase(slide)
    if (slide.type === 'iphoneSpin')
      return renderIPhoneSpin(slide)
    if (slide.type === 'iphoneKeynote')
      return renderIPhoneKeynote(slide)
    if (slide.type === 'poll')
      return renderPoll(slide)
    if (slide.type === 'closing')
      return renderClosing(slide)
    throw new Error(`Unsupported slide type at index ${index}: ${slide.type}`)
  })()

  if (index === 0 && slide.type === 'title')
    return body
  if (slide.type === 'equation' && !slide.className)
    return `${slideDivider({ ...slide, className: 'px-10 py-8 glyde-slide' })}

${body}`
  if (slide.type === 'steps' && !slide.className)
    return `${slideDivider({ ...slide, className: 'px-10 py-8 glyde-slide' })}

${body}`
  if (slide.type === 'viteShowcase' && !slide.className)
    return `${slideDivider({ ...slide, className: 'px-10 py-8 glyde-slide' })}

${body}`
  if (slide.type === 'iphoneSpin' && !slide.className)
    return `${slideDivider({ ...slide, className: 'p-0 glyde-slide' })}

${body}`
  if (slide.type === 'iphoneKeynote' && !slide.className)
    return `${slideDivider({ ...slide, className: 'p-0 glyde-slide', transition: slide.transition || 'fade' })}

${body}`
  return `${slideDivider(slide)}

${body}`
}

function deckSource({ deck, theme }) {
  const slides = deck.slides.map((slide, index) => renderSlide(slide, index)).join('\n\n')
  return `${frontmatter(deck)}

${styleBlock(theme)}

${slides}
`
}

async function copyDirectory(source, target) {
  await fsp.mkdir(target, { recursive: true })
  await fsp.cp(source, target, { recursive: true })
}

const iphonePoses = {
  screen: { x: 0.02, y: 0.08, z: 0 },
  camera: { x: 0.02, y: Math.PI - 0.42, z: 0 },
  buttons: { x: 0.04, y: -1.18, z: 0 },
  connector: { x: -0.72, y: 0.18, z: 0.05 },
}

function persistentIPhoneChapters(deck) {
  return Object.fromEntries(deck.slides.flatMap((slide, index) => {
    if (slide.type !== 'iphoneKeynote')
      return []
    const highlight = (slide.highlights || [])[0] || {}
    const id = slide.activeId || highlight.id
    if (!id)
      throw new Error(`iphoneKeynote slide ${index + 1} must define activeId or a highlighted id.`)
    const pose = slide.pose || iphonePoses[id]
    if (!pose)
      throw new Error(`iphoneKeynote slide ${index + 1} must define a pose for state "${id}".`)
    return [[index + 1, {
      id,
      color: highlight.color || slide.color || '#29B6F6',
      pose,
      scale: Number(slide.scale || 1),
      durationMs: Number(slide.durationMs || 900),
    }]]
  }))
}

async function writeGlobalLayers(deck, outputDir) {
  const globalLayerPath = path.join(outputDir, 'global-top.vue')
  if (!deck.slides.some(slide => slide.type === 'iphoneKeynote')) {
    await fsp.rm(globalLayerPath, { force: true })
    return
  }

  const chapters = JSON.stringify(persistentIPhoneChapters(deck), null, 2).replaceAll('<', '\\u003c')

  await fsp.writeFile(globalLayerPath, `<script setup lang="ts">
import { useNav } from '@slidev/client'

const { currentPage } = useNav()
const chapters = ${chapters}
</script>

<template>
  <IPhoneKeynoteStage :slide-no="currentPage" :chapters="chapters" />
</template>
`)
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const themePath = path.resolve(projectRoot, args.theme)
  const theme = await readJson(themePath)
  const inputPath = args.input ? path.resolve(projectRoot, args.input) : null
  const inputDeck = inputPath ? await readJson(inputPath) : null
  const deck = normalizeDeck(inputDeck, args.brief, {
    audience: args.audience,
    deliveryMode: args.deliveryMode,
  })
  const outputDir = path.join(projectRoot, 'generated', args.slug)

  await fsp.mkdir(path.join(outputDir, 'components'), { recursive: true })
  await fsp.mkdir(path.join(outputDir, 'styles'), { recursive: true })
  await fsp.mkdir(path.join(outputDir, 'theme'), { recursive: true })

  await fsp.writeFile(path.join(outputDir, 'slides.md'), deckSource({ deck, theme }))
  await fsp.writeFile(path.join(outputDir, 'deck.json'), `${JSON.stringify(deck, null, 2)}\n`)
  await fsp.writeFile(path.join(outputDir, 'theme', 'theme.json'), `${JSON.stringify(theme, null, 2)}\n`)
  await fsp.writeFile(path.join(outputDir, 'package.json'), JSON.stringify({
    name: `glyde-generated-${args.slug}`,
    private: true,
    type: 'module',
    scripts: {
      dev: 'slidev slides.md --open false',
      build: 'slidev build slides.md',
      export: 'slidev export slides.md --per-slide',
    },
    devDependencies: {
      '@slidev/cli': '^52.1.0',
      '@slidev/theme-default': '^0.25.0',
      three: '^0.184.0',
    },
  }, null, 2))

  await copyDirectory(path.join(productRoot, 'components'), path.join(outputDir, 'components'))
  await copyDirectory(path.join(productRoot, 'styles'), path.join(outputDir, 'styles'))
  await writeGlobalLayers(deck, outputDir)

  console.log(`Generated native Slidev deck at generated/${args.slug}`)
  if (inputPath)
    console.log(`Source deck JSON: ${path.relative(projectRoot, inputPath)}`)
  console.log(`Theme: ${path.relative(projectRoot, themePath)}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
