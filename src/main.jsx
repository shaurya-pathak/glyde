import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createDraftSource,
  createQualityReport,
  createSkillPlan,
  studioTemplates,
} from './lib/studioData.js'
import './styles.css'

const STORAGE_KEY = 'glyde-studio-state-v1'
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
  const brief = stored.brief || selectedTemplate.defaultBrief
  const drafts = stored.drafts || {}

  return {
    selectedTemplateId: selectedTemplate.id,
    brief,
    drafts: {
      ...drafts,
      [selectedTemplate.id]: drafts[selectedTemplate.id] || createDraftSource({ template: selectedTemplate, brief }).source,
    },
  }
}

function StatusPill({ tone = 'neutral', children }) {
  return <span className={`status-pill status-pill--${tone}`}>{children}</span>
}

function App() {
  const [state, setState] = useState(createInitialState)
  const [sourceTab, setSourceTab] = useState('source')
  const [session, setSession] = useState(null)
  const [sessionError, setSessionError] = useState('')
  const [isCreatingSession, setIsCreatingSession] = useState(false)

  const selectedTemplate = useMemo(
    () => studioTemplates.find((template) => template.id === state.selectedTemplateId) || studioTemplates[0],
    [state.selectedTemplateId],
  )

  const draftSource = state.drafts[selectedTemplate.id] || createDraftSource({ template: selectedTemplate, brief: state.brief }).source
  const skillPlan = useMemo(
    () => createSkillPlan({ brief: state.brief, template: selectedTemplate, source: draftSource }).skills,
    [draftSource, selectedTemplate, state.brief],
  )
  const qualityReport = useMemo(
    () => createQualityReport({ source: draftSource, template: selectedTemplate }),
    [draftSource, selectedTemplate],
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
        [nextTemplate.id]: current.drafts[nextTemplate.id] || createDraftSource({
          template: nextTemplate,
          brief: current.brief || nextTemplate.defaultBrief,
        }).source,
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

  function regenerateDraft() {
    setState((current) => ({
      ...current,
      drafts: {
        ...current.drafts,
        [selectedTemplate.id]: createDraftSource({ template: selectedTemplate, brief: current.brief }).source,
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
          <button type="button" onClick={regenerateDraft}>Regenerate source</button>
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
          Glyde keeps Slidev as the product format and gives AI a clean workspace: skills, theme tokens,
          reusable components, hosted interactions, and quality checks.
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
            />
          )}

          {sourceTab === 'brief' && (
            <div className="brief-editor">
              <label htmlFor="deck-brief">Deck brief</label>
              <textarea
                id="deck-brief"
                value={state.brief}
                onChange={(event) => updateBrief(event.target.value)}
              />
              <button type="button" onClick={regenerateDraft}>Generate deterministic draft</button>
            </div>
          )}

          {sourceTab === 'plan' && (
            <div className="plan-view">
              {skillPlan.map((item) => (
                <article key={item.id} className="plan-row">
                  <span>{item.order}</span>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.reason}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="workbench-panel preview-panel" aria-label="Live preview">
          <div className="panel-header">
            <div>
              <p className="eyebrow">{selectedTemplate.kicker}</p>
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
            <li>LLM-ready harness with deterministic fallback.</li>
            <li>Local session simulation before production hosting.</li>
          </ul>
        </section>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
