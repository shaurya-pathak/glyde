# Glyde Roadmap

## Strategic Bet

Glyde should start as the easiest way to make impressive Slidev decks, not as a general presentation platform.

The wedge is:

> Brief -> skill plan -> native Slidev project -> preview -> revise -> export.

The product wins if a solo creator can make something that feels like it required a front-end collaborator.

The bigger platform bet is:

> Host Slidev decks on a central Glyde server, then add simple native interactive state so presentations can become live sessions instead of static exports.

## Roadmap Principles

1. Stay close to Slidev.
2. Build a thin UI before a full editor.
3. Make skills composable before making them numerous.
4. Treat visual QA as part of generation.
5. Prefer native Slidev source over intermediate abstractions.
6. Use one `theme.json` as the design contract for generated decks.
7. Optimize for one person building quickly with AI assistance.

## Phase 0: Product Spine

Goal: define the smallest complete Glyde loop.

Deliverables:

- `PRODUCT.md` defines the vision.
- `ROADMAP.md` defines the build path.
- First skill list is chosen.
- `product/theme/theme.json` defines the first unified brand/theme contract.

Key decision:

- Use Slidev markdown, Vue components, CSS, and assets as the canonical project format.

Why:

- The model already has strong prior knowledge of markdown, Vue, CSS, and Slidev-style authoring.
- A custom JSON schema adds translation tax before the product has earned it.
- Staying native preserves Slidev's ceiling instead of compressing it into a smaller abstraction.
- Skills and quality checks can add structure without replacing the source format.

## Phase 1: Native Slidev Skill Harness

Goal: make skills produce and edit real Slidev projects directly.

Build:

- `product/skills/` folder for reusable slide-generation instructions.
- `product/theme/theme.json` for color, typography, spacing, component defaults, and generation rules.
- `examples/` folder for known-good Slidev decks.
- `scripts/new-deck.mjs` to scaffold a deck workspace from a brief or template.
- `scripts/check-slide-fit.mjs` remains the visual QA gate.
- Generated project output:
  - `slides.md`
  - `components/`
  - `styles/`
  - assets
  - optional speaker notes later

Start with these native Slidev patterns:

- `title`
- `section`
- `text`
- `two_column`
- `step_reveal`
- `quick_poll`
- `image_hero`
- `chart`
- `closing`

Success criteria:

- Running one command creates or updates a valid Slidev deck.
- The generated deck can be previewed with `npm run glyde:dev`.
- The generated deck passes `npm run check:fit`.

Suggested command:

```bash
npm run glyde:new -- --brief "A technical talk about..."
```

## Phase 2: Skill Files

Goal: make generation modular instead of one mega-prompt.

Build a `product/skills/` folder where each skill is a small local file.

Each skill should define:

- Name.
- Purpose.
- When to use.
- Required inputs.
- Output pattern.
- Design rules.
- Theme token usage.
- Component choices.
- Common revisions.
- Quality checklist.

Initial skills:

- `title_slide`
- `section_divider`
- `narrative_outline`
- `two_column_comparison`
- `step_reveal`
- `quick_poll`
- `image_hero`
- `chart_slide`
- `technical_diagram`
- `closing_summary`

Success criteria:

- A deck plan can reference skills by name.
- Each skill maps cleanly to one or more native Slidev slide patterns or components.
- The AI can choose skills from a compact registry.

Solo-builder note:

- Do not over-engineer skill loading yet. Plain markdown skill files are enough.

## Phase 3: AI Generation CLI

Goal: generate a native Slidev deck from a short brief.

Build:

- `scripts/generate-deck.mjs`
- Inputs:
  - brief text
  - audience
  - deck type
  - slide count
  - tone
  - optional source material
- Output:
  - `generated/<slug>/slides.md`
  - `generated/<slug>/components/`
  - `generated/<slug>/styles/`

Generation flow:

1. Normalize the brief.
2. Load `product/theme/theme.json`.
3. Propose an outline.
4. Choose skills per section.
5. Generate or edit native Slidev files using theme tokens.
6. Run fit check.
7. Report warnings and next edits.

Success criteria:

- You can generate a rough deck from a paragraph.
- The deck uses at least 3 different skills.
- The output runs without hand repair most of the time.

Important constraint:

- Avoid generating arbitrary Vue at first. Let AI assemble known blocks before it writes custom code.
- Prefer editing `slides.md` and passing props into trusted components.

## Phase 4: Minimal Web UI

Goal: create the missing Slidev UI without building a full slide editor.

Build a small local web app:

- Brief input.
- Deck type selector.
- Outline preview.
- Generate button.
- Preview iframe.
- Revision box.
- Quality report panel.
- File/source view.

The UI loop:

1. User writes a brief.
2. Glyde proposes an outline.
3. User accepts or tweaks.
4. Glyde generates.
5. User previews.
6. User asks for revisions.

Success criteria:

- A non-Slidev user can create and preview a deck without touching the terminal.
- A technical user can open the generated source immediately.

Do not build yet:

- Drag-and-drop canvas.
- Multi-user collaboration.
- Theme marketplace.
- Full asset manager.

## Phase 5: Component Library

Goal: make decks feel meaningfully above normal slide tools.

Initial components:

- `StepReveal`
- `QuickPoll`
- `Tabs`
- `Timeline`
- `MetricGrid`
- `BeforeAfter`
- `CodeWalkthrough`
- `DataChart`
- `ProductFrame`
- `InteractiveDiagram`

Component standards:

- Easy props.
- Responsive within slide bounds.
- Works in presenter mode.
- Has sane defaults.
- Has a matching skill.
- Has visual QA examples.

Success criteria:

- Generated decks regularly include interactive or web-native slides.
- Components make the product feel different from normal deck generators.

## Phase 6: Revision Engine

Goal: make iteration feel magical and controlled.

Revision types:

- Revise one slide.
- Revise one section.
- Change tone.
- Add interaction.
- Simplify.
- Make more visual.
- Add speaker notes.
- Convert slide type.
- Re-theme deck.

Implementation:

- Keep native Slidev source as the editable source.
- Let revisions target slide numbers, headings, component blocks, or file paths.
- Re-run the Slidev preview/build path after every change.
- Run quality checks after every meaningful change.

Success criteria:

- User can improve a deck through natural language.
- Changes are scoped and do not rewrite the whole deck unnecessarily.

## Phase 7: Export And Share

Goal: make output useful outside the local dev loop.

Build:

- Static export.
- PDF export.
- Hosted preview link.
- Download source bundle.
- Eventually PowerPoint or Google Slides export if demand is clear.

Success criteria:

- User can present the deck.
- User can send the deck.
- User can keep the source.

## Phase 8: Hosted Interactive Sessions

Goal: turn hosted Slidev decks into live, state-aware presentation sessions.

This is where Glyde becomes more than a generator. A deck hosted on the central server can know what is happening during a class, meeting, or talk.

Initial stateful features:

- Poll responses.
- Poll reveal state.
- Current slide.
- Presenter/session mode.
- Step reveal progress.
- Audience join code.
- Simple attendance or participant count.
- Per-slide interaction events.

Important constraint:

- Keep the first interaction model simple. Do not build a full classroom platform or analytics suite yet.

Recommended first realtime model:

- A hosted deck has a stable deck URL.
- A live run creates a session ID.
- Audience members join with a short code or QR link.
- Components read/write state through a tiny Glyde client.
- Presenter controls decide what is revealed.

Example:

```ts
const poll = useGlydePoll("warmup-linear-situation")
poll.vote("A")
poll.reveal()
```

Central server responsibilities:

- Store deck projects.
- Serve built Slidev decks.
- Create live sessions.
- Persist lightweight interaction state.
- Broadcast state changes to presenter and audience clients.
- Store session summaries when useful.

Slide component responsibilities:

- Render gracefully without a live session.
- Use local state in preview mode.
- Use Glyde session state when hosted live.
- Keep props simple enough for AI to generate reliably.

Early hosted components:

- `QuickPoll`
- `StepReveal`
- `AudiencePrompt`
- `ConfidenceCheck`
- `LiveCounter`
- `SessionQRCode`

Success criteria:

- A presenter can host a generated deck on Glyde.
- Audience members can answer a poll from their devices.
- The presenter can reveal the result in the Slidev deck.
- The same deck still works locally without hosted state.

Why this matters:

- Slidev gives Glyde the high ceiling.
- Hosting gives Glyde distribution.
- Realtime state gives Glyde a reason to exist beyond "AI generated markdown."

## Flagship Demo Paths

Pick one first, then expand.

### Option A: Product Demo Deck

Best for showing web-native advantage.

Example:

- Hero.
- Problem.
- Current workflow.
- Product walkthrough.
- Interactive component demo.
- Architecture.
- Pricing.
- Closing.

### Option B: Technical Talk

Best for engineers and Slidev-native audience.

Example:

- Problem framing.
- Code walkthrough.
- Architecture diagram.
- Timeline.
- Live-ish demo frame.
- Tradeoff matrix.
- Closing.

### Option C: Interactive Lesson

Best because the current prototype already exists.

Example:

- Objective.
- Warm-up poll.
- Concept reveal.
- Interactive graph.
- Guided practice.
- Error analysis.
- Exit ticket.

Recommendation:

- Use the current lesson prototype as the engineering fixture.
- Market the first public demo as a product demo or technical talk so Glyde does not get boxed into education too early.

## Near-Term Build Order

Week 1:

- Lock `product/theme/theme.json` as the design source of truth.
- Define the first skill format.
- Create a native Slidev deck scaffolder.
- Keep `examples/epiq-cloud-transformation/` as the golden fixture.
- Keep `StepReveal`, `QuickPoll`, and `DesmosEmbed` working.

Week 2:

- Add first skill files.
- Add AI prompt that emits native Slidev markdown from a brief.
- Add preview/build and fit-check pipeline.
- Generate 3 sample decks.

Week 3:

- Build minimal web UI.
- Add outline approval.
- Add preview iframe.
- Add revision input.

Week 4:

- Improve component library.
- Add quality report UI.
- Add static/PDF export.
- Polish flagship demo.

## The Solo Builder Trap List

Avoid these until the loop is working:

- Building a full visual editor.
- Supporting every Slidev feature.
- Making a marketplace.
- Supporting PowerPoint import.
- Building accounts and billing.
- Building too many skills before the first 10 are excellent.
- Letting AI generate arbitrary unreviewed UI code for every slide.
- Creating a custom deck schema before native Slidev generation breaks down.
- Letting each skill invent its own visual style instead of obeying `product/theme/theme.json`.

## The First Magical Moment

The first magical moment should be:

> I paste a messy idea, choose "technical talk" or "product demo," and Glyde gives me a polished Slidev deck with real interactive components that I can preview and revise immediately.

Everything in the roadmap should serve that moment.
