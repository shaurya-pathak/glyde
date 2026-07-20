import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  createDraftSource,
  createLiveSessionSimulation,
  createQualityReport,
  createSkillPlan,
  getTemplateLibrary,
} from '../src/lib/studioData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const templates = getTemplateLibrary()
const persistentTemplate = templates.find(template => template.id === 'iphone-component-tour')
const plan = createSkillPlan({
  audience: 'technical',
  brief: 'Create a developer presentation with sourced metrics, a comparison chart, and a persistent product sequence.',
  deliveryMode: 'presented',
  template: persistentTemplate,
})
const draft = createDraftSource({ plan })
const report = createQualityReport({ source: draft.source, deliveryMode: 'presented' })
const viewedReport = createQualityReport({ source: draft.source, deliveryMode: 'viewed' })
const slopReport = createQualityReport({
  source: draft.source.replace('Visible copy budget by delivery mode', 'Unlock the power of a game-changing journey'),
  deliveryMode: 'presented',
})
const denseComponentTitle = Array.from({ length: 72 }, (_, index) => `detail${index + 1}`).join(' ')
const denseComponentReport = createQualityReport({
  source: draft.source.replace('Visible copy budget by delivery mode', denseComponentTitle),
  deliveryMode: 'presented',
})
const missingIntentRun = spawnSync(process.execPath, ['scripts/generate-deck.mjs', '--slug', 'missing-intent-smoke'], {
  cwd: projectRoot,
  encoding: 'utf8',
})
const missingDeliveryRun = spawnSync(process.execPath, [
  'scripts/generate-deck.mjs',
  '--audience',
  'Technical leaders',
  '--slug',
  'missing-delivery-smoke',
], {
  cwd: projectRoot,
  encoding: 'utf8',
})
const session = createLiveSessionSimulation({ seed: plan.id, participants: 9 })
let missingStudioIntentRejected = false
try {
  createSkillPlan({ brief: 'Draft before asking the audience.' })
}
catch (error) {
  missingStudioIntentRejected = /audience/i.test(error.message)
}

const persistentComponentSource = fs.readFileSync(path.join(projectRoot, 'product/components/IPhoneKeynoteStage.vue'), 'utf8')
const productStylesSource = fs.readFileSync(path.join(projectRoot, 'product/styles/index.css'), 'utf8')
const offsetSmokeRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'glyde-persistent-offset-'))
const offsetSlug = path.basename(offsetSmokeRoot).toLowerCase()
const offsetInputPath = path.join(offsetSmokeRoot, 'deck.json')
const offsetOutputPath = path.join(projectRoot, 'generated', offsetSlug)
let offsetStateMapPassed = false
let customTransitionPassed = false
try {
  fs.writeFileSync(offsetInputPath, JSON.stringify({
    title: 'Persistent offset regression',
    author: 'Glyde',
    audience: 'Developers and technical teams',
    deliveryMode: 'presented',
    slides: [
      { type: 'title', title: 'Persistent offset regression' },
      { type: 'cards', title: 'Context one', cards: [] },
      { type: 'cards', title: 'Context two', cards: [] },
      {
        type: 'iphoneKeynote',
        activeId: 'screen',
        transition: 'slide-left',
        pose: { x: 0, y: 0, z: 0 },
        highlights: [{ id: 'screen', label: 'Screen', detail: 'The authored sequence starts on page four.' }],
      },
    ],
  }))
  const offsetRun = spawnSync(process.execPath, [
    'scripts/generate-deck.mjs',
    '--input',
    offsetInputPath,
    '--slug',
    offsetSlug,
  ], {
    cwd: projectRoot,
    encoding: 'utf8',
  })
  if (offsetRun.status === 0) {
    const globalLayer = fs.readFileSync(path.join(offsetOutputPath, 'global-top.vue'), 'utf8')
    const generatedSlides = fs.readFileSync(path.join(offsetOutputPath, 'slides.md'), 'utf8')
    offsetStateMapPassed = globalLayer.includes('"4": {') && !globalLayer.includes('"2": {')
    customTransitionPassed = generatedSlides.includes('transition: slide-left')
  }
}
finally {
  fs.rmSync(offsetOutputPath, { recursive: true, force: true })
  fs.rmSync(offsetSmokeRoot, { recursive: true, force: true })
}

const checks = [
  ['flagship templates are exposed', templates.length >= 3],
  ['audience is normalized before planning', plan.intent.audience === 'Developers and technical teams'],
  ['delivery mode is recorded', plan.intent.deliveryMode === 'presented'],
  ['persistent skill is selected', plan.skills.some(skill => skill.id === 'persistent-object')],
  ['chart skill is selected from brief signals', plan.skills.some(skill => skill.id === 'evidence-chart')],
  ['draft source records intent in frontmatter', draft.source.includes('glydeAudience:') && draft.source.includes('glydeDeliveryMode:')],
  ['draft source uses an evidence chart', draft.source.includes('<EvidenceChart')],
  ['quality report checks visual coverage', Number.isFinite(report.metrics.visualCoverage)],
  ['viewed mode has a larger copy budget', viewedReport.metrics.densityLimit > report.metrics.densityLimit],
  ['formulaic copy is flagged', slopReport.metrics.slopPhraseCount >= 2],
  ['component-rendered copy counts toward density', denseComponentReport.issues.some(issue => issue.id === 'dense-slide')],
  ['persistent state map follows authored slide positions', offsetStateMapPassed],
  ['authored persistent maps disable legacy fallback pages', persistentComponentSource.includes('Object.keys(props.chapters).length > 0 ? props.chapters : fallbackChapters')],
  ['persistent slides preserve authored transitions', customTransitionPassed],
  ['reduced motion disables Slidev route transitions', productStylesSource.includes('--slidev-transition-duration: 0.001ms')],
  ['Studio planning requires audience first', missingStudioIntentRejected],
  ['CLI requires audience first', missingIntentRun.status !== 0 && missingIntentRun.stderr.includes('audience')],
  ['CLI requires delivery mode second', missingDeliveryRun.status !== 0 && missingDeliveryRun.stderr.includes('deliveryMode')],
  ['session simulation has attendees', session.attendees.length === 9],
]

const failed = checks.filter(([, passed]) => !passed)

if (failed.length > 0) {
  for (const [label] of failed)
    console.error(`studio harness smoke failed: ${label}`)
  process.exitCode = 1
}
else {
  console.log(`studio harness smoke passed: ${templates.length} templates, ${plan.skills.length} skills, ${report.metrics.visualCoverage}% visual coverage`)
}
