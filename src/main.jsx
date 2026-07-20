import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  audienceOptions,
  createDraftSource,
  createQualityReport,
  createSkillPlan,
  deliveryModes,
  studioTemplates,
} from './lib/studioData.js'
import './styles.css'

const STORAGE_KEY = 'glyde-studio-state-v2'
const DEFAULT_SERVER_URL = 'http://localhost:4177'

function readStoredState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  }
  catch {
    return {}
  }
}

function writeStoredState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function createInitialState() {
  const stored = readStoredState()
  const selectedTemplateId = stored.selectedTemplateId || studioTemplates[0].id
  const selectedTemplate = studioTemplates.find((template) => template.id === selectedTemplateId) || studioTemplates[0]
  const audience = stored.audience || ''
  const deliveryMode = stored.deliveryMode || ''
  const brief = stored.brief || selectedTemplate.defaultBrief
  const drafts = stored.drafts || {}
  const intentReady = Boolean(audience && deliveryMode)

  return {
    selectedTemplateId: selectedTemplate.id,
    audience,
    deliveryMode,
    brief,
    drafts: {
      ...drafts,
      [selectedTemplate.id]: drafts[selectedTemplate.id] || (intentReady
        ? createDraftSource({ audience, brief, deliveryMode, template: selectedTemplate }).source
        : ''),
    },
  }
}

function StatusPill({ tone = 'neutral', children }) {
  return <span className={`status-pill status-pill--${tone}`}>{children}</span>
}

function App() {
  const [state, setState] = useState(createInitialState)
  const [sourceTab, setSourceTab] = useState('brief')
  const [session, setSession] = useState(null)
  const [sessionError, setSessionError] = useState('')
  const [isCreatingSession, setIsCreatingSession] = useState(false)

  const selectedTemplate = useMemo(
    () => studioTemplates.find((template) => template.id === state.selectedTemplateId) || studioTemplates[0],
    [state.selectedTemplateId],
  )

  const intentReady = Boolean(state.audience && state.deliveryMode)

  const draftSource = state.drafts[selectedTemplate.id] || ''
  const skillPlan = useMemo(
    () => intentReady
      ? createSkillPlan({
          audience: state.audience,
          brief: state.brief,
          deliveryMode: state.deliveryMode,
          template: selectedTemplate,
        })
      : null,
    [intentReady, selectedTemplate, state.audience, state.brief, state.deliveryMode],
  )
  const qualityReport = useMemo(
    () => createQualityReport({ source: draftSource, deliveryMode: state.deliveryMode, template: selectedTemplate }),
    [draftSource, selectedTemplate, state.deliveryMode],
  )

  useEffect(() => {
    writeStoredState(state)
  }, [state])

  function selectTemplate(templateId) {
    const nextTemplate = studioTemplates.find((template) => template.id === templateId) || studioTemplates[0]
    setState((current) => ({
      ...current,
      selectedTemplateId: nextTemplate.id,
      brief: current.brief || nextTemplate.defaultBrief,
      drafts: {
        ...current.drafts,
        [nextTemplate.id]: current.drafts[nextTemplate.id] || (current.audience && current.deliveryMode
          ? createDraftSource({
              audience: current.audience,
              template: nextTemplate,
              brief: current.brief || nextTemplate.defaultBrief,
              deliveryMode: current.deliveryMode,
            }).source
          : ''),
      },
    }))
    setSession(null)
    setSessionError('')
  }

  function updateBrief(brief) {
    setState((current) => ({
      ...current,
      brief,
    }))
  }

  function updateIntent(field, value) {
    setState((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function regenerateDraft() {
    if (!intentReady)
      return
    setState((current) => ({
      ...current,
      drafts: {
        ...current.drafts,
        [selectedTemplate.id]: createDraftSource({
          audience: current.audience,
          brief: current.brief,
          deliveryMode: current.deliveryMode,
          template: selectedTemplate,
        }).source,
      },
    }))
  }

  function updateDraft(source) {
    setState((current) => ({
      ...current,
      drafts: {
        ...current.drafts,
        [selectedTemplate.id]: source,
      },
    }))
  }

  async function createSession() {
    setIsCreatingSession(true)
    setSessionError('')
    try {
      const response = await fetch(`${DEFAULT_SERVER_URL}/api/sessions`, { method: 'POST' })
      if (!response.ok)
        throw new Error(`Session server returned ${response.status}`)
      const payload = await response.json()
      setSession(payload)
    }
    catch (error) {
      setSession(null)
      setSessionError('Start the local session server with npm run glyde:server, then try again.')
    }
    finally {
      setIsCreatingSession(false)
    }
  }

  const presenterUrl = session
    ? `${window.location.origin}${selectedTemplate.deckPath}?sessionId=${session.sessionId}&serverUrl=${encodeURIComponent(DEFAULT_SERVER_URL)}`
    : ''
  const joinUrl = session ? `${DEFAULT_SERVER_URL}/join/${session.joinCode}` : ''

  return (
    <main className="studio-shell">
      <header className="studio-topbar">
        <div className="brand-lockup">
          <span className="brand-mark">G</span>
          <div>
            <strong>Glyde Studio</strong>
            <span>Native Slidev authoring for AI-assisted decks</span>
          </div>
        </div>
        <nav className="topbar-actions" aria-label="Studio actions">
          <a href={selectedTemplate.deckPath} target="_blank" rel="noreferrer">Open deck</a>
          <button type="button" onClick={regenerateDraft} disabled={!intentReady}>Regenerate source</button>
          <button type="button" className="primary-action" onClick={createSession} disabled={isCreatingSession}>
            {isCreatingSession ? 'Starting...' : 'Start live session'}
          </button>
        </nav>
      </header>

      <section className="mission-strip" aria-label="Product thesis">
        <div>
          <p className="eyebrow">Studio loop</p>
          <h1>Write source, preview the deck, keep the web-native ceiling.</h1>
        </div>
        <p>
          Start with audience and delivery mode. Then shape concise copy, evidence, visuals, and motion into
          editable Slidev source.
        </p>
      </section>

      <section className="template-rail" aria-label="Template library">
        {studioTemplates.map((template) => (
          <button
            key={template.id}
            className={`template-tile ${selectedTemplate.id === template.id ? 'is-active' : ''}`}
            style={{ '--accent': template.accent }}
            type="button"
            onClick={() => selectTemplate(template.id)}
          >
            <span>{template.kicker}</span>
            <strong>{template.title}</strong>
            <small>{template.description}</small>
          </button>
        ))}
      </section>

      <section className="studio-grid">
        <section className="workbench-panel source-panel" aria-label="Source editor">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Source workspace</p>
              <h2>{selectedTemplate.sourceTitle}</h2>
            </div>
            <div className="segmented-control" aria-label="Editor mode">
              <button type="button" className={sourceTab === 'source' ? 'is-active' : ''} onClick={() => setSourceTab('source')}>
                Source
              </button>
              <button type="button" className={sourceTab === 'brief' ? 'is-active' : ''} onClick={() => setSourceTab('brief')}>
                Brief
              </button>
              <button type="button" className={sourceTab === 'plan' ? 'is-active' : ''} onClick={() => setSourceTab('plan')}>
                Plan
              </button>
            </div>
          </div>

          {sourceTab === 'source' && (
            <textarea
              className="source-editor"
              spellCheck="false"
              value={draftSource}
              onChange={(event) => updateDraft(event.target.value)}
              aria-label="Editable Slidev source"
              disabled={!intentReady}
              placeholder="Answer the audience and delivery questions before drafting source."
            />
          )}

          {sourceTab === 'brief' && (
            <div className="brief-editor">
              <section className="intent-question">
                <label htmlFor="deck-audience"><span>1</span> Who is the presentation for?</label>
                <select
                  id="deck-audience"
                  value={state.audience}
                  onChange={(event) => updateIntent('audience', event.target.value)}
                  required
                >
                  <option value="" disabled>Choose the audience</option>
                  {audienceOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </section>

              <fieldset className="intent-question">
                <legend><span>2</span> How will they consume it?</legend>
                <div className="delivery-options">
                  {deliveryModes.map((mode) => (
                    <button
                      key={mode.value}
                      type="button"
                      className={state.deliveryMode === mode.value ? 'is-active' : ''}
                      onClick={() => updateIntent('deliveryMode', mode.value)}
                    >
                      <strong>{mode.label}</strong>
                      <small>{mode.description}</small>
                    </button>
                  ))}
                </div>
              </fieldset>

              <section className="intent-question intent-question--brief">
                <label htmlFor="deck-brief"><span>3</span> What should the deck accomplish?</label>
                <textarea
                  id="deck-brief"
                  value={state.brief}
                  onChange={(event) => updateBrief(event.target.value)}
                />
              </section>
              <button type="button" onClick={regenerateDraft} disabled={!intentReady}>
                {intentReady ? 'Generate focused draft' : 'Answer the first two questions'}
              </button>
            </div>
          )}

          {sourceTab === 'plan' && (
            <div className="plan-view">
              {skillPlan ? (
                <>
                  <div className="intent-summary">
                    <span>{skillPlan.intent.deliveryMode}</span>
                    <strong>{skillPlan.intent.audience}</strong>
                  </div>
                  {skillPlan.skills.map((item) => (
                    <article key={item.id} className="plan-row">
                      <span>{item.order}</span>
                      <div>
                        <strong>{item.name}</strong>
                        <p>{item.reason}</p>
                      </div>
                    </article>
                  ))}
                </>
              ) : (
                <p className="intent-empty">Complete questions 1 and 2 in the Brief tab before Glyde builds a plan.</p>
              )}
            </div>
          )}
        </section>

        <section className="workbench-panel preview-panel" aria-label="Reference preview">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Reference preview · {selectedTemplate.kicker}</p>
              <h2>{selectedTemplate.title}</h2>
            </div>
            <StatusPill tone={qualityReport.score >= 85 ? 'good' : 'warn'}>{qualityReport.score}% ready</StatusPill>
          </div>

          <div className="preview-frame">
            <iframe title={selectedTemplate.title} src={selectedTemplate.deckPath} />
          </div>

          <div className="preview-meta">
            {selectedTemplate.capabilities.map((capability) => (
              <span key={capability}>{capability}</span>
            ))}
          </div>
        </section>
      </section>

      <section className="inspector-grid">
        <section className="workbench-panel quality-panel" aria-label="Quality report">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Quality harness</p>
              <h2>Source and preview checks</h2>
            </div>
            <StatusPill tone="neutral">{qualityReport.metrics.slideCount} slides</StatusPill>
          </div>
          <div className="quality-list">
            {qualityReport.checklist.map((check) => (
              <article key={check.label} className={`quality-row quality-row--${check.passed ? 'good' : 'warn'}`}>
                <span>{check.passed ? 'OK' : 'FIX'}</span>
                <div>
                  <strong>{check.label}</strong>
                  <p>{check.passed ? 'This check is passing for the current source.' : 'The current source needs attention before a polished demo.'}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="workbench-panel live-panel" aria-label="Live session">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Local publish simulation</p>
              <h2>Hosted interaction loop</h2>
            </div>
            <StatusPill tone={session ? 'good' : 'neutral'}>{session ? 'online' : 'local'}</StatusPill>
          </div>

          {session ? (
            <div className="session-details">
              <div>
                <span>Join code</span>
                <strong>{session.joinCode}</strong>
              </div>
              <label>
                Audience URL
                <input readOnly value={joinUrl} />
              </label>
              <label>
                Presenter URL
                <input readOnly value={presenterUrl} />
              </label>
            </div>
          ) : (
            <div className="session-empty">
              <p>
                Start the local session server, then create a hosted session for `QuickPoll` demos.
              </p>
              {sessionError && <strong>{sessionError}</strong>}
            </div>
          )}
        </section>

        <section className="workbench-panel decisions-panel" aria-label="Implementation decisions">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Decisions</p>
              <h2>One-shot defaults</h2>
            </div>
          </div>
          <ul>
            <li>Developer-first Studio over drag-and-drop canvas.</li>
            <li>Browser drafts over database persistence.</li>
            <li>Structured authoring contract with deterministic fallback.</li>
            <li>Local session simulation before production hosting.</li>
          </ul>
        </section>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
