import {
  createDraftSource,
  createLiveSessionSimulation,
  createQualityReport,
  createSkillPlan,
  getTemplateLibrary,
} from '../src/lib/studioData.js'

const templates = getTemplateLibrary()
const plan = createSkillPlan({
  brief: 'Create a developer-first Studio Loop with source editor, live preview, quality checks, and local audience simulation.',
  templateId: 'studio-loop',
})
const draft = createDraftSource({ plan })
const report = createQualityReport(draft.source)
const session = createLiveSessionSimulation({ seed: plan.id, participants: 9 })

const checks = [
  ['flagship templates are exposed', templates.length >= 3],
  ['skill plan has skills', plan.skills.length >= 4],
  ['draft source has Slidev frontmatter', draft.source.startsWith('---')],
  ['draft source uses StepReveal', draft.source.includes('<StepReveal')],
  ['draft source uses QuickPoll', draft.source.includes('<QuickPoll')],
  ['quality report has a usable score', report.score >= 60],
  ['session simulation has attendees', session.attendees.length === 9],
]

const failed = checks.filter(([, passed]) => !passed)

if (failed.length > 0) {
  for (const [label] of failed)
    console.error(`studio harness smoke failed: ${label}`)
  process.exitCode = 1
}
else {
  console.log(`studio harness smoke passed: ${templates.length} flagship templates, ${plan.skills.length} skills, quality ${report.score}`)
}
