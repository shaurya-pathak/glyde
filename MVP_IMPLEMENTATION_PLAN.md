# Glyde MVP Implementation Plan

## MVP Definition

Build a hosted Slidev deck generator with one live interactive component.

The user-facing demo:

1. User gives Glyde a short brief.
2. Glyde generates a native Slidev deck.
3. User previews the deck locally or through the web UI.
4. User starts a hosted live session.
5. Audience joins through a code or link.
6. Audience votes in a `QuickPoll`.
7. Presenter reveals results inside the Slidev deck.

This MVP proves the three core bets:

- AI makes Slidev easier to author.
- Slidev gives Glyde a high web-native ceiling.
- Glyde hosting adds native shared state that plain static decks do not have.

## Non-Goals

Do not build these in the first pass:

- Full drag-and-drop editor.
- Account system.
- Billing.
- Marketplace.
- PowerPoint import/export.
- Many realtime components.
- Arbitrary AI-generated Vue for every slide.
- Robust production deployment.
- Complex classroom analytics.

## Architecture

The MVP has four layers:

1. Native Slidev deck workspace.
2. Skill-assisted deck generation.
3. Central hosting/session server.
4. Live-aware Slidev components.

Recommended local shape:

```text
glyde/
  product/
    components/
      QuickPoll.vue
      StepReveal.vue
      DesmosEmbed.vue
    styles/
      index.css
    theme/
      theme.json
    skills/
      title-slide.md
      section-divider.md
      two-column.md
      step-reveal.md
      quick-poll.md
      closing-summary.md
  examples/
    <reference-deck>/
      slides.md
  server/
    package.json
    src/
      index.ts
      sessions.ts
      deck-store.ts
      types.ts
      public-client.ts
  scripts/
    generate-deck.mjs
    check-slide-fit.mjs
  generated/
    <deck-slug>/
      slides.md
      components/
      styles/
      package.json
```

Keep the first implementation local-first. The "central server" can be a local Node server for MVP purposes, as long as the architecture is compatible with hosting later.

## Technical Decisions

### Source Format

Native Slidev is the source of truth:

- `slides.md`
- Vue components
- CSS
- assets
- `product/theme/theme.json` as the unified design contract

No custom Glyde JSON schema in the MVP.

### Generation Strategy

The first AI generation path can be simple:

- Read skill files.
- Read `product/theme/theme.json`.
- Read a brief.
- Ask the model to produce native `slides.md`.
- Prefer known components, simple markdown, and theme tokens.
- Write generated deck to `generated/<slug>/`.
- Run Slidev preview/build and fit check.

If direct API wiring is too slow for the experiment, use a deterministic generator first and leave the AI prompt as a documented command/input. The MVP should still prove the hosting and live component loop.

### Live State Strategy

Use a tiny session server with WebSocket or Server-Sent Events.

Recommended MVP:

- HTTP endpoints for creating sessions and voting.
- WebSocket for broadcasting state updates to presenter and audience clients.

State can be in memory for MVP.

Persistence is not required.

### Component Strategy

`QuickPoll` should support two modes:

- Local mode: behaves like the current component with local selected/reveal state.
- Hosted mode: connects to Glyde session state if session context exists.

The same deck should not break when there is no live session.

## Workstreams For Subagents

### Agent 1: Native Generation And Skills

Ownership:

- `product/skills/`
- `product/theme/theme.json` usage in generation prompts
- `scripts/generate-deck.mjs`
- `generated/` example output
- `package.json` scripts related to generation if needed

Task:

- Create the first skill files.
- Implement a minimal deck generator that creates a Slidev deck from a brief.
- The generator may be deterministic or LLM-ready, but it must output native `slides.md`.
- Generated deck must use `QuickPoll` at least once.
- Generated deck must follow `product/theme/theme.json`.

Deliverables:

- `product/skills/title-slide.md`
- `product/skills/section-divider.md`
- `product/skills/two-column.md`
- `product/skills/step-reveal.md`
- `product/skills/quick-poll.md`
- `product/skills/closing-summary.md`
- `scripts/generate-deck.mjs`
- sample generated deck under `generated/demo/`

Acceptance criteria:

- `node scripts/generate-deck.mjs --brief "..." --slug demo` creates a deck.
- The generated deck can run with Slidev.
- The generated `slides.md` includes a `QuickPoll` component.
- The generator does not introduce a custom JSON schema.
- The generated deck uses the shared Epiq-inspired theme contract.

Risk:

- Agent may overbuild. Keep it file-based and minimal.

### Agent 2: Session Server

Ownership:

- `server/`

Task:

- Build a tiny central server for hosted deck sessions.
- Serve session creation and join flows.
- Maintain in-memory poll state.
- Broadcast state changes to connected clients.

Recommended stack:

- Node + TypeScript.
- Fastify or Express.
- `ws` for WebSocket.

Required endpoints:

- `POST /api/sessions`
  - Creates a session.
  - Returns `{ sessionId, joinCode }`.
- `GET /api/sessions/:sessionId`
  - Returns current session state.
- `POST /api/sessions/:sessionId/polls/:pollId/vote`
  - Body: `{ optionIndex: number, participantId?: string }`.
  - Updates vote counts.
- `POST /api/sessions/:sessionId/polls/:pollId/reveal`
  - Body: `{ revealed: boolean }`.
  - Sets reveal state.
- `GET /join/:joinCode`
  - Simple audience page for voting.
- WebSocket `/ws?sessionId=...`
  - Broadcasts state updates.

State shape:

```ts
type PollState = {
  pollId: string
  options: string[]
  counts: number[]
  revealed: boolean
  totalVotes: number
}

type SessionState = {
  sessionId: string
  joinCode: string
  currentSlide?: number
  polls: Record<string, PollState>
  participantCount: number
  createdAt: string
}
```

Acceptance criteria:

- Can create a session.
- Can vote in a poll.
- Can reveal poll results.
- WebSocket clients receive state updates.
- Server runs locally with one command.

Risk:

- Avoid auth, persistence, and deployment in MVP.

### Agent 3: Live-Aware QuickPoll Component

Ownership:

- `product/components/QuickPoll.vue`
- `product/theme/theme.json` component token compatibility where relevant
- optional shared client helper under `product/components/` or `server/src/public-client.ts`
- generated deck integration if needed

Task:

- Update `QuickPoll` so it can use hosted session state when available.
- Preserve current local-only behavior.

Proposed props:

```ts
defineProps<{
  pollId?: string
  question: string
  options: string[]
  correctIndex?: number
  explanation?: string
  live?: boolean
  sessionId?: string
  serverUrl?: string
}>()
```

Behavior:

- If `live` and `sessionId` are present, votes go to the session server.
- If live state is unavailable, component falls back to local state.
- Presenter can reveal results.
- When revealed, show vote counts or percentages.
- Existing correct-answer feedback should still work locally.

Acceptance criteria:

- Example and generated `slides.md` files still work without server.
- A generated hosted deck can pass `sessionId` and use shared state.
- Vote counts update without page refresh.
- Reveal state updates in presenter view.
- Poll styling remains compatible with the shared theme tokens.

Risk:

- Keep UI simple. Do not redesign the entire component.

### Agent 4: Host/Preview Integration

Ownership:

- root scripts
- server static hosting hooks
- `package.json`
- any `README` or usage docs

Task:

- Wire together commands so the full MVP can be run.
- Make it possible to preview generated deck and run session server.
- Document the demo path.

Potential scripts:

```json
{
  "glyde:generate": "node scripts/generate-deck.mjs",
  "glyde:server": "npm run dev --prefix server",
  "glyde:demo": "concurrently \"npm run dev\" \"npm run glyde:server\""
}
```

Acceptance criteria:

- Fresh user can run the demo from documented commands.
- `npm run dev` still previews the reference deck.
- Existing `npm run check:fit` still works.
- Docs explain the MVP flow.

Risk:

- Avoid complex monorepo restructuring.

## Integration Order

1. Agent 2 builds server first because it defines live state contracts.
2. Agent 3 updates `QuickPoll` against those contracts.
3. Agent 1 generates a deck that uses the live-ready `QuickPoll`.
4. Agent 4 wires scripts and docs.
5. Coordinator reviews all file changes.
6. Coordinator runs:
   - install if needed
   - server smoke test
   - deck generation
   - Slidev preview/build
   - fit check
   - manual browser test if available

## End-To-End Demo Script

The final MVP should support this narrative:

1. Start server:

```bash
npm run glyde:server
```

2. Generate deck:

```bash
npm run glyde:generate -- --slug demo --brief "Create a short interactive product demo deck for Glyde, a tool that makes Slidev easier through AI skills and hosted polling."
```

3. Start generated deck preview:

```bash
npm run glyde:dev
```

4. Create live session:

```bash
curl -X POST http://localhost:4177/api/sessions
```

5. Open presenter deck with session ID:

```text
http://localhost:3030/?sessionId=<sessionId>&serverUrl=http://localhost:4177
```

6. Open audience join page:

```text
http://localhost:4177/join/<joinCode>
```

7. Audience votes.
8. Presenter reveals results.
9. Poll results update inside the deck.

## Quality Gates

Required:

- `npm run dev` starts the reference deck.
- `npm run glyde:dev` starts the generated demo deck.
- `npm run check:fit` passes or reports known issues.
- `npm run glyde:server` starts server.
- `npm run glyde:generate -- --slug demo --brief "..."` creates output.
- `QuickPoll` works locally without session server.
- `QuickPoll` works with session server.

Nice to have:

- A Playwright smoke test for voting and reveal.
- A `README.md` section for MVP demo.
- A generated deck that showcases why Glyde is more than normal slides.

## Coordinator Review Checklist

Before finalizing:

- Confirm no custom Glyde JSON schema was introduced.
- Confirm native Slidev remains the source format.
- Confirm `product/theme/theme.json` is used as the visual contract.
- Confirm server state is simple and in-memory.
- Confirm generated deck uses known components.
- Confirm local-only `QuickPoll` behavior did not regress.
- Confirm commands are documented.
- Confirm no unrelated repo files were churned.
- Confirm no secrets or credentials were added.

## One-Shot Success Definition

The experiment succeeds if a fresh run can produce this without human code review:

- A native Slidev deck generated from a brief.
- A central local server hosting live session state.
- A live `QuickPoll` where audience votes update presenter results.
- Clear commands to run the whole thing.
- Existing prototype still works.
