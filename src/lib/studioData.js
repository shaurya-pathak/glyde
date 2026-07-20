const themeContract = {
  name: 'epiq-enterprise',
  sourcePath: 'product/theme/theme.json',
  tone: 'confident, modern, enterprise, clear, consultative',
  colors: {
    background: '#F5F5F5',
    surface: '#FFFFFF',
    surfaceAccent: '#DEE0FF',
    primary: '#010ED0',
    text: '#0A0D31',
    muted: '#5F6567',
    success: '#1DAE22',
    warning: '#FF9800',
  },
  typography: {
    headingFamily: '"Inter Tight", "Inter", system-ui, sans-serif',
    bodyFamily: 'Helvetica, Arial, system-ui, sans-serif',
    monoFamily: '"IBM Plex Mono", "SFMono-Regular", Consolas, monospace',
  },
  generationRules: [
    'Generate native Slidev markdown with Vue component props.',
    'Prefer crisp enterprise layouts and short confident headings.',
    'Use primary blue for action or emphasis only.',
    'Keep slides editable instead of hiding content in custom schemas.',
  ],
}

export const studioSkills = [
  {
    id: 'title-slide',
    name: 'Title Slide',
    sourcePath: 'product/skills/title-slide.md',
    components: [],
    purpose: 'Open with a short headline, audience value, and three compact proof pills.',
    signals: ['headline', 'audience promise', 'proof pills'],
  },
  {
    id: 'two-column',
    name: 'Two Column',
    sourcePath: 'product/skills/two-column.md',
    components: [],
    purpose: 'Frame comparison, problem/solution, or claim/proof moments.',
    signals: ['comparison', 'claim', 'proof'],
  },
  {
    id: 'step-reveal',
    name: 'Step Reveal',
    sourcePath: 'product/skills/step-reveal.md',
    components: ['StepReveal'],
    purpose: 'Make a process unfold gradually with the shared StepReveal component.',
    signals: ['process', 'sequence', 'workflow'],
  },
  {
    id: 'quick-poll',
    name: 'Quick Poll',
    sourcePath: 'product/skills/quick-poll.md',
    components: ['QuickPoll'],
    purpose: 'Add one live audience signal that can fall back to local behavior.',
    signals: ['poll', 'audience', 'live session'],
  },
  {
    id: 'section-divider',
    name: 'Section Divider',
    sourcePath: 'product/skills/section-divider.md',
    components: [],
    purpose: 'Create one clear shift in the story with sparse copy.',
    signals: ['section break', 'transition', 'narrative shift'],
  },
  {
    id: 'closing-summary',
    name: 'Closing Summary',
    sourcePath: 'product/skills/closing-summary.md',
    components: [],
    purpose: 'Close with one core idea, three takeaways, and a next demo action.',
    signals: ['takeaways', 'summary', 'next action'],
  },
]

export const studioTemplates = [
  {
    id: 'iphone-component-tour',
    name: 'Persistent 3D Product Showcase',
    title: 'Persistent 3D Product Showcase',
    kicker: 'Three.js + Slidev',
    description: 'A persistent WebGL product object stays alive while the slides choreograph camera, controls, and feature beats.',
    recommendedBrief: 'Create a developer-loved product keynote where a persistent 3D device stays mounted across slides while the narrative moves around it.',
    defaultBrief: 'Create a developer-loved product keynote where a persistent 3D device stays mounted across slides while the narrative moves around it.',
    sourceTitle: 'generated/iphone-component-tour/slides.md',
    deckPath: '/decks/iphone-component-tour/index.html',
    accent: '#e85d04',
    slideCount: 7,
    audience: 'developers, founders, and product teams',
    defaultSkills: ['title-slide', 'two-column', 'section-divider', 'step-reveal', 'quick-poll', 'closing-summary'],
    tags: ['3d', 'product', 'keynote', 'component'],
    capabilities: ['Persistent global layer', 'Three.js component', 'Slide-driven choreography'],
  },
  {
    id: 'week-1-equation',
    name: 'Interactive Classroom Math Deck',
    title: 'Interactive Classroom Math Deck',
    kicker: 'Lesson + live exploration',
    description: 'A classroom-ready proof that combines guided explanation, embedded math exploration, and audience checks.',
    recommendedBrief: 'Create a short interactive math lesson with a reveal sequence, live exploration, and a check-for-understanding moment.',
    defaultBrief: 'Create a short interactive math lesson with a reveal sequence, live exploration, and a check-for-understanding moment.',
    sourceTitle: 'generated/week-1-equation/slides.md',
    deckPath: '/decks/week-1-equation/index.html',
    accent: '#168a4a',
    slideCount: 5,
    audience: 'learners and instructors',
    defaultSkills: ['title-slide', 'step-reveal', 'quick-poll', 'closing-summary'],
    tags: ['education', 'math', 'interaction'],
    capabilities: ['Guided reveal', 'Embedded exploration', 'Live check'],
  },
  {
    id: 'epiq-cloud-transformation',
    name: 'Animation-Heavy Web Keynote',
    title: 'Animation-Heavy Web Keynote',
    kicker: 'Vite + Vue showcase',
    description: 'A polished enterprise/keynote deck that demonstrates branded narrative, reactive components, and web-native pacing.',
    recommendedBrief: 'Create a polished web-native keynote that shows how Glyde can turn a strategic story into a branded, interactive Slidev experience.',
    defaultBrief: 'Create a polished web-native keynote that shows how Glyde can turn a strategic story into a branded, interactive Slidev experience.',
    sourceTitle: 'generated/epiq-cloud-transformation/slides.md',
    deckPath: '/decks/epiq-cloud-transformation/index.html',
    accent: '#3057d5',
    slideCount: 8,
    audience: 'developers, executives, and customer teams',
    defaultSkills: ['title-slide', 'two-column', 'step-reveal', 'quick-poll', 'closing-summary'],
    tags: ['enterprise', 'animation', 'brand', 'vite'],
    capabilities: ['Theme contract', 'Reactive components', 'Executive narrative'],
  },
]

export function getTemplateLibrary() {
  return studioTemplates.map((template) => ({ ...template, defaultSkills: [...template.defaultSkills], tags: [...template.tags] }))
}

export function getTemplateById(templateId = 'studio-loop') {
  return studioTemplates.find((template) => template.id === templateId) ?? studioTemplates[0]
}

export function getSkillById(skillId) {
  return studioSkills.find((skill) => skill.id === skillId) ?? null
}

export function createSkillPlan(input = {}) {
  const options = typeof input === 'string' ? { brief: input } : input
  const brief = cleanText(options.brief || getTemplateById(options.templateId).recommendedBrief)
  const template = options.template || getTemplateById(options.templateId)
  const briefTokens = tokenize(brief)
  const selectedIds = new Set(template.defaultSkills)

  if (hasAny(briefTokens, ['poll', 'vote', 'audience', 'live', 'session']))
    selectedIds.add('quick-poll')
  if (hasAny(briefTokens, ['process', 'workflow', 'pipeline', 'steps', 'loop']))
    selectedIds.add('step-reveal')
  if (hasAny(briefTokens, ['compare', 'versus', 'before', 'after', 'problem', 'solution']))
    selectedIds.add('two-column')
  if (hasAny(briefTokens, ['chapter', 'section', 'shift', 'transition']))
    selectedIds.add('section-divider')

  const orderedSkills = [...studioSkills]
    .filter((skill) => selectedIds.has(skill.id))
    .map((skill, index) => ({
      ...skill,
      order: index + 1,
      reason: reasonForSkill(skill, briefTokens, template),
    }))

  return {
    id: stableId(`${template.id}:${brief}`),
    mode: options.mode || 'deterministic-fallback',
    brief,
    templateId: template.id,
    templateName: template.name,
    theme: {
      name: themeContract.name,
      sourcePath: themeContract.sourcePath,
      tone: themeContract.tone,
      colors: { ...themeContract.colors },
    },
    skills: orderedSkills,
    orchestration: [
      'Normalize the brief and template selection.',
      'Choose reusable skills before drafting copy.',
      'Render native Slidev markdown and trusted Vue component props.',
      'Run local quality heuristics for structure, interaction, density, and theme alignment.',
    ],
  }
}

export function createDraftSource(input = {}) {
  const options = typeof input === 'string' ? { brief: input } : input
  const template = options.template || getTemplateById(options.templateId)
  const plan = options.plan || createSkillPlan({ brief: options.brief || template.recommendedBrief, template })
  const title = cleanText(options.title || titleFromBrief(plan.brief, template))
  const deck = createDraftDeck({ ...options, title, template, plan })
  const source = renderDeckSource(deck)
  const quality = createQualityReport(source)

  return {
    mode: plan.mode,
    template,
    plan,
    deck,
    source,
    quality,
  }
}

export function analyzeSource(source = '') {
  const text = String(source || '')
  const slides = splitSlides(text)
  const componentMatches = [...text.matchAll(/<([A-Z][A-Za-z0-9]*)\b/g)].map((match) => match[1])
  const components = [...new Set(componentMatches)]
  const wordsBySlide = slides.map((slide) => tokenize(stripMarkup(slide)).length)
  const issueList = []
  const strengthList = []

  if (!/^---\s*[\s\S]*?\s*---/.test(text.trim()))
    issueList.push(issue('missing-frontmatter', 'error', 'Add Slidev frontmatter so preview/build settings are explicit.'))
  else
    strengthList.push(signal('frontmatter', 'Slidev frontmatter is present.'))

  if (slides.length < 4)
    issueList.push(issue('too-few-slides', 'warning', 'Use at least four slides for a complete studio loop.'))
  else
    strengthList.push(signal('slide-count', `${slides.length} editable slides detected.`))

  const denseSlides = wordsBySlide
    .map((count, index) => ({ count, slide: index + 1 }))
    .filter((entry) => entry.count > 120)
  denseSlides.forEach((entry) => {
    issueList.push(issue('dense-slide', 'warning', `Slide ${entry.slide} has about ${entry.count} words; split or tighten it.`))
  })

  if (components.includes('QuickPoll'))
    strengthList.push(signal('live-signal', 'QuickPoll is wired for local/live audience state.'))
  else
    issueList.push(issue('missing-live-signal', 'warning', 'Add one QuickPoll or equivalent live signal.'))

  if (components.includes('StepReveal'))
    strengthList.push(signal('progressive-disclosure', 'StepReveal gives the deck a controlled interaction.'))

  if (!/glyde-|--glyde-|#010ED0|#0A0D31/.test(text))
    issueList.push(issue('weak-theme-link', 'info', 'Reference the Glyde theme tokens or classes for stronger visual continuity.'))
  else
    strengthList.push(signal('theme-link', 'Source references Glyde theme classes or tokens.'))

  if (/\bTODO\b|\blorem ipsum\b/i.test(text))
    issueList.push(issue('placeholder-copy', 'warning', 'Replace placeholder copy before previewing with reviewers.'))

  const componentScore = components.includes('QuickPoll') ? 15 : 0
  const revealScore = components.includes('StepReveal') ? 10 : 0
  const structureScore = Math.min(30, slides.length * 5)
  const densityPenalty = denseSlides.length * 8
  const severityPenalty = issueList.reduce((sum, item) => sum + (item.severity === 'error' ? 24 : item.severity === 'warning' ? 10 : 3), 0)
  const score = clamp(45 + structureScore + componentScore + revealScore - densityPenalty - severityPenalty, 0, 100)

  return {
    score,
    status: score >= 85 ? 'ready' : score >= 68 ? 'review' : 'needs-work',
    metrics: {
      slideCount: slides.length,
      componentCount: components.length,
      components,
      averageWordsPerSlide: wordsBySlide.length ? Math.round(wordsBySlide.reduce((sum, count) => sum + count, 0) / wordsBySlide.length) : 0,
      maxWordsOnSlide: wordsBySlide.length ? Math.max(...wordsBySlide) : 0,
    },
    strengths: strengthList,
    issues: issueList,
  }
}

export function createQualityReport(input = '') {
  const source = typeof input === 'string' ? input : input.source
  const report = analyzeSource(source)

  return {
    ...report,
    generatedAt: null,
    heuristicsVersion: 'studio-harness-0.1',
    checklist: [
      checklistItem('Native Slidev source', report.metrics.slideCount > 0 && report.issues.every((item) => item.id !== 'missing-frontmatter')),
      checklistItem('Reusable component signal', report.metrics.components.length > 0),
      checklistItem('Local/live audience path', report.metrics.components.includes('QuickPoll')),
      checklistItem('Reasonable slide density', report.metrics.maxWordsOnSlide <= 120),
    ],
  }
}

export function createLiveSessionSimulation(input = {}) {
  const seed = cleanText(input.seed || input.brief || 'glyde-studio-loop')
  const sessionId = input.sessionId || `local-${stableId(seed).slice(0, 8)}`
  const pollId = input.pollId || 'studio-loop-signal'
  const options = input.options || ['Source clarity', 'Preview confidence', 'Quality signals']
  const participants = Math.max(1, Number(input.participants || 12))
  const weightedOptions = options.map((option, index) => {
    const weight = (hash(`${seed}:${option}:${index}`) % 7) + 1
    return { option, weight }
  })
  const totalWeight = weightedOptions.reduce((sum, vote) => sum + vote.weight, 0)
  const allocated = allocateCounts(weightedOptions.map((vote) => vote.weight), totalWeight, participants)

  const normalizedVotes = weightedOptions.map((vote, index) => {
    const count = allocated[index]
    return {
      option: vote.option,
      votes: count,
      percentage: Math.round((count / participants) * 100),
    }
  })

  return {
    mode: 'local-simulation',
    sessionId,
    serverUrl: 'http://localhost:8787',
    deckUrlParams: `?sessionId=${encodeURIComponent(sessionId)}&serverUrl=${encodeURIComponent('http://localhost:8787')}`,
    polls: [
      {
        pollId,
        question: input.question || 'What should the team inspect first?',
        options,
        responses: normalizedVotes,
      },
    ],
    attendees: Array.from({ length: participants }, (_, index) => ({
      id: `local-attendee-${index + 1}`,
      name: `Local attendee ${index + 1}`,
      connected: index % 5 !== 0,
    })),
  }
}

function createDraftDeck({ title, template, plan }) {
  const keywords = keywordsFromBrief(plan.brief)
  const subject = keywords.slice(0, 3).join(' ') || template.name

  return {
    title,
    author: 'Glyde',
    description: plan.brief,
    slides: [
      {
        type: 'title',
        eyebrow: template.kicker,
        title,
        body: sentenceFromBrief(plan.brief, `A deterministic Studio draft for ${template.audience}.`),
        pills: ['Native Slidev', 'Skill plan', 'Local preview'],
      },
      {
        type: 'two-column',
        title: 'Studio Loop Surface',
        leftTitle: 'Authoring context',
        leftItems: ['Brief and template stay visible', 'Source remains editable markdown', 'Theme and skills explain each choice'],
        rightTitle: 'Preview contract',
        rightItems: ['Render native Slidev source', 'Keep trusted Vue props inspectable', 'Surface quality checks before handoff'],
      },
      {
        type: 'steps',
        title: 'Generation Orchestration',
        stepTitle: 'Brief to usable draft',
        steps: [
          { label: 'Plan', body: `Select ${plan.skills.length} skills from the template and brief signals.` },
          { label: 'Draft', body: `Generate native Slidev around ${subject}.` },
          { label: 'Inspect', body: 'Score structure, interaction, density, and theme alignment.' },
          { label: 'Simulate', body: 'Create local session state without requiring API wiring.' },
        ],
      },
      {
        type: 'section',
        title: 'Quality signals are part of the loop',
        body: 'The harness does not pretend to be a full reviewer. It gives the Studio UI fast, explainable checks that help developers revise source confidently.',
      },
      {
        type: 'poll',
        title: 'Local Session Check',
        promptTitle: 'What should the team inspect first?',
        promptBody: 'This poll can run as local simulated state now and connect to the live server later.',
        pollId: 'studio-loop-signal',
        question: 'What should the team inspect first?',
        options: ['Source clarity', 'Preview confidence', 'Quality signals'],
      },
      {
        type: 'closing',
        title: 'Ready For Studio UI',
        heading: 'The harness is deterministic, inspectable, and LLM-ready.',
        body: 'React can call one stable module for templates, plans, draft source, quality reports, and local session simulation.',
        bullets: [
          'Template metadata comes with skill IDs and source paths',
          'Drafts use native Slidev and shared component names',
          'Quality reports explain strengths and issues',
        ],
      },
    ],
  }
}

function renderDeckSource(deck) {
  return `${renderFrontmatter(deck)}

${renderThemeStyle()}

${deck.slides.map(renderSlide).join('\n\n---\n\n')}`
}

function renderFrontmatter(deck) {
  return `---
theme: default
title: "${escapeYaml(deck.title)}"
titleTemplate: '%s'
author: "${escapeYaml(deck.author)}"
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

function renderThemeStyle() {
  const colors = themeContract.colors
  return `<style>
:root {
  --glyde-primary: ${colors.primary};
  --glyde-surface: ${colors.surface};
  --glyde-text: ${colors.text};
  --glyde-muted: ${colors.muted};
  --glyde-accent: ${colors.surfaceAccent};
}
.glyde-slide { color: var(--glyde-text); }
.glyde-eyebrow { color: var(--glyde-primary); font-size: 0.72rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.glyde-card { background: var(--glyde-surface); border: 1px solid rgba(0, 0, 0, 0.15); border-radius: 16px; padding: 1.25rem; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.1); }
.glyde-pill { display: inline-flex; border-radius: 999px; background: var(--glyde-primary); color: white; padding: 0.55rem 0.85rem; font-weight: 800; }
</style>`
}

function renderSlide(slide) {
  if (slide.type === 'title')
    return renderTitleSlide(slide)
  if (slide.type === 'two-column')
    return renderTwoColumnSlide(slide)
  if (slide.type === 'steps')
    return renderStepsSlide(slide)
  if (slide.type === 'section')
    return renderSectionSlide(slide)
  if (slide.type === 'poll')
    return renderPollSlide(slide)
  if (slide.type === 'closing')
    return renderClosingSlide(slide)
  return `# ${escapeHtml(slide.title || 'Untitled')}`
}

function renderTitleSlide(slide) {
  const pills = slide.pills.map((pill) => `<span class="glyde-pill">${escapeHtml(pill)}</span>`).join('\n      ')
  return `<section class="glyde-slide grid grid-cols-[1.08fr_0.92fr] gap-8 items-center h-full px-12 py-10">
  <div>
    <p class="glyde-eyebrow">${escapeHtml(slide.eyebrow)}</p>
    <h1>${escapeHtml(slide.title)}</h1>
    <p>${escapeHtml(slide.body)}</p>
    <div class="flex gap-3 mt-7 flex-wrap">
      ${pills}
    </div>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">orchestration harness</p>
    <h2 class="!mt-2">Plan, draft, inspect, simulate.</h2>
    <p class="!mb-0">The source stays plain Slidev while the Studio UI gets structured metadata.</p>
  </div>
</section>`
}

function renderTwoColumnSlide(slide) {
  return `# ${escapeHtml(slide.title)}

<div class="grid grid-cols-2 gap-6 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.leftTitle)}</p>
    <ul>
      ${slide.leftItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n      ')}
    </ul>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">${escapeHtml(slide.rightTitle)}</p>
    <ul>
      ${slide.rightItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n      ')}
    </ul>
  </div>
</div>`
}

function renderStepsSlide(slide) {
  return `<section class="glyde-slide px-12 py-10">
  <h1>${escapeHtml(slide.title)}</h1>
  <StepReveal
    title="${escapeHtml(slide.stepTitle)}"
    :steps='${escapeVueProp(slide.steps)}'
  ></StepReveal>
</section>`
}

function renderSectionSlide(slide) {
  return `<section class="glyde-slide h-full grid place-items-center text-center px-16 py-10" style="background: #0A0D31; color: white;">
  <div>
    <p class="glyde-eyebrow" style="color: #DEE0FF;">quality checkpoint</p>
    <h1>${escapeHtml(slide.title)}</h1>
    <p>${escapeHtml(slide.body)}</p>
  </div>
</section>`
}

function renderPollSlide(slide) {
  return `# ${escapeHtml(slide.title)}

<div class="grid grid-cols-[0.9fr_1.1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">audience signal</p>
    <h3>${escapeHtml(slide.promptTitle)}</h3>
    <p>${escapeHtml(slide.promptBody)}</p>
  </div>
  <QuickPoll
    poll-id="${escapeHtml(slide.pollId)}"
    question="${escapeHtml(slide.question)}"
    :options='${escapeVueProp(slide.options)}'
    live
  ></QuickPoll>
</div>`
}

function renderClosingSlide(slide) {
  return `# ${escapeHtml(slide.title)}

<div class="grid grid-cols-[1fr_1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">takeaway</p>
    <h3>${escapeHtml(slide.heading)}</h3>
    <p>${escapeHtml(slide.body)}</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">ready to wire</p>
    <ul>
      ${slide.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('\n      ')}
    </ul>
  </div>
</div>`
}

function splitSlides(source) {
  const trimmed = String(source || '').trim()
  if (!trimmed)
    return []
  const withoutFrontmatter = trimmed.replace(/^---\s*[\s\S]*?\s*---\s*/, '')
  return withoutFrontmatter.split(/\n---\n/g).map((slide) => slide.trim()).filter(Boolean)
}

function stripMarkup(value) {
  return String(value || '')
    .replace(/<style>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[{}[\]:"'=()/.,!?;#`*-]/g, ' ')
}

function tokenize(value) {
  return String(value || '').toLowerCase().match(/[a-z0-9]+/g) || []
}

function keywordsFromBrief(brief) {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'create', 'deck', 'demo'])
  return [...new Set(tokenize(brief).filter((token) => token.length > 3 && !stopWords.has(token)))].slice(0, 6)
}

function hasAny(tokens, candidates) {
  const tokenSet = new Set(tokens)
  return candidates.some((candidate) => tokenSet.has(candidate))
}

function reasonForSkill(skill, briefTokens, template) {
  const matchedSignal = skill.signals.find((signalText) => tokenize(signalText).some((token) => briefTokens.includes(token)))
  if (matchedSignal)
    return `Matched brief signal: ${matchedSignal}.`
  if (template.defaultSkills.includes(skill.id))
    return `Included by the ${template.name} template.`
  return 'Selected as a supporting Studio skill.'
}

function titleFromBrief(brief, template) {
  const words = cleanText(brief).split(/\s+/).filter(Boolean)
  const afterFor = cleanText(brief).match(/\bfor\s+([^,.]+)/i)?.[1]
  if (afterFor)
    return titleCase(afterFor).slice(0, 72)
  return titleCase(words.slice(0, 7).join(' ') || template.name)
}

function sentenceFromBrief(brief, fallback) {
  const sentence = cleanText(brief).split(/[.!?]/).find(Boolean)
  return sentence ? `${sentence.trim()}.` : fallback
}

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function titleCase(value) {
  return cleanText(value).replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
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

function escapeVueProp(value) {
  return JSON.stringify(value ?? null).replaceAll("'", '&#39;')
}

function stableId(value) {
  return hash(value).toString(36).padStart(6, '0')
}

function allocateCounts(weights, totalWeight, totalCount) {
  const rawCounts = weights.map((weight) => (weight / totalWeight) * totalCount)
  const counts = rawCounts.map(Math.floor)
  let remaining = totalCount - counts.reduce((sum, count) => sum + count, 0)
  const order = rawCounts
    .map((raw, index) => ({ index, remainder: raw - Math.floor(raw) }))
    .sort((a, b) => b.remainder - a.remainder)

  for (let index = 0; index < remaining; index += 1)
    counts[order[index % order.length].index] += 1

  return counts
}

function hash(value) {
  let result = 2166136261
  for (const char of String(value || '')) {
    result ^= char.charCodeAt(0)
    result = Math.imul(result, 16777619)
  }
  return result >>> 0
}

function clamp(value, min, max) {
  return Math.min(Math.max(Math.round(value), min), max)
}

function issue(id, severity, message) {
  return { id, severity, message }
}

function signal(id, message) {
  return { id, message }
}

function checklistItem(label, passed) {
  return { label, passed: Boolean(passed) }
}
