# Glyde Product Definition

## Core Vision

Glyde makes Slidev-quality presentations accessible to people who want more impressive, interactive, web-native slides without needing to become Slidev experts.

Slidev already has a higher ceiling than traditional slide tools because it sits on the web ecosystem: Vue components, CSS, animations, embeds, data visualization, code, interactivity, and real software UI patterns. The problem is that most people cannot comfortably access that ceiling. Glyde exists to close that gap.

## Thesis

AI makes people more productive, but productivity is not just speed. It lets people attempt work that used to be too expensive, too technical, or too time-consuming.

For presentations, that means AI should help people make slides that are more impressive, more interactive, and more useful than what they would have made manually.

Glyde should not merely generate a normal slide deck faster. It should help users produce web-quality presentation experiences.

## One-Line Definition

Glyde is an AI-assisted creation layer for generating, editing, and presenting high-quality Slidev decks through reusable skills and web components.

## Product Wedge

Slidev is powerful, but the UI does not exist in the way most creators expect.

Glyde becomes that missing interface:

- A friendly way to author Slidev decks.
- A skill system that knows how to create specific kinds of high-quality slides.
- A component library for interactive presentation blocks.
- A unified `theme.json` contract that keeps generated decks visually coherent while staying flexible.
- A generation workflow that turns intent into polished, editable Slidev output.
- A hosting layer that lets simple interactive components share state during live sessions.

## Target User

Primary user: people who care about making better presentations but do not want to hand-author every slide in markdown, Vue, and CSS.

Initial strong users:

- Founders making product demos and investor decks.
- Educators making interactive lessons.
- Engineers making technical talks.
- Product teams making launch decks, strategy decks, and internal explainers.
- Creators making visually rich web-native presentations.

The shared trait is not industry. It is ambition: they want slides that feel sharper than standard presentation software.

## Positioning

Glyde is not PowerPoint with AI.

Glyde is not a generic deck generator.

Glyde is a way to make web-native presentations approachable.

Closest promise:

> Make the kind of slides you could build with a front-end team, through an AI-assisted slide studio.

## What Glyde Does

### 1. Intent Capture

The user describes what they are trying to make:

- A pitch deck.
- A product demo.
- A classroom lesson.
- A technical walkthrough.
- A data story.
- A keynote-style narrative.

Glyde captures the constraints that matter:

- Audience.
- Goal.
- Tone.
- Length.
- Source material.
- Desired level of visual ambition.
- Interactivity needs.
- Export or presentation format.

### 2. Skill-Based Generation

Glyde should be built around skills: reusable generation capabilities that know how to create specific slide patterns well.

Skills are the product primitive.

A skill is not just a prompt. It includes:

- When to use it.
- What inputs it needs.
- What output structure it creates.
- Which components it can use.
- Design rules.
- Quality checks.
- Revision behavior.

Example skills:

- `title_slide`
- `narrative_outline`
- `comparison_slide`
- `product_demo_slide`
- `interactive_poll`
- `step_reveal`
- `data_chart`
- `timeline`
- `technical_diagram`
- `code_walkthrough`
- `math_exploration`
- `case_study`
- `before_after`
- `image_hero`
- `closing_summary`

The user does not need to know the skill names. Glyde chooses and combines them based on intent.

### 3. Web Component Library

The ceiling gets higher when slides can use real web components.

Glyde should provide a growing component library for Slidev:

- Step reveals.
- Polls and checks.
- Tabs.
- Timelines.
- Charts.
- Interactive diagrams.
- Product mockups.
- Code walkthroughs.
- Embedded calculators or simulations.
- Before/after comparisons.
- Media-rich hero slides.
- Live-ish demo frames.

A web component layer is a huge part of the product because it turns generated decks from static documents into interactive presentation software.

### 4. Theme Contract

Glyde should be flexible, but every deck needs a unified design source of truth.

The theme contract lives in `product/theme/theme.json` and should define:

- Brand tone.
- Color tokens.
- Typography.
- Layout spacing.
- Component defaults.
- Slide pattern guidance.
- Generation rules.

Skills should read and obey the theme before writing slides. Components should expose enough props to adapt to a theme without rewriting the component.

### 5. Native Slidev Authoring

Glyde should produce real Slidev output.

Native Slidev source should be the product format, not an implementation detail:

- `slides.md`
- Vue components
- CSS/theme files
- assets
- export artifacts

This matters because Slidev's power comes from the web ecosystem. Glyde should help generate, edit, and QA that source directly instead of forcing it through a narrower custom schema too early.

### 6. Editing Loop

The core loop should feel like:

1. Describe the deck.
2. Glyde proposes an outline.
3. Glyde generates the deck.
4. User edits by asking for changes or using lightweight controls.
5. Glyde updates the Slidev source.
6. Preview, present, or export.

Common edits:

- Make this more visual.
- Add interaction here.
- Convert this into a chart.
- Make this slide more executive-friendly.
- Add a technical appendix.
- Make the design more minimal.
- Add speaker notes.
- Tighten the story.
- Turn this section into a demo sequence.

### 7. Quality Gates

Because generated slides can easily look broken, quality checks are part of the product.

Glyde should check:

- Text overflow.
- Element overlap.
- Mobile or presentation viewport fit.
- Missing assets.
- Broken embeds.
- Inconsistent theme usage.
- Too much text on a slide.
- Component misuse.
- Export readiness.

The existing `scripts/check-slide-fit.mjs` is an early seed of this quality system.

### 8. Hosted Live Sessions

Glyde should eventually host generated Slidev decks on a central server.

Hosting unlocks features that local static decks cannot easily provide:

- Audience polling.
- Session join links.
- Presenter-controlled reveal state.
- Current slide state.
- Simple participant counts.
- Lightweight response summaries.
- Stateful classroom or meeting interactions.

The important idea is not to build a heavy classroom platform immediately. The first version should make simple interactive components work natively when a deck is hosted.

The same deck should still work locally. Hosted state is an upgrade path, not a requirement.

## MVP

The first useful MVP should make one workflow excellent:

Generate and edit a polished Slidev deck from a short brief, using a small set of high-quality skills and components.

MVP scope:

- Deck brief intake.
- AI-generated outline.
- Native Slidev markdown generation.
- Slidev project scaffolding.
- Reusable Slidev components.
- Unified `product/theme/theme.json`.
- A small skill set for common slide types.
- Local preview.
- Fit check.
- Static export.
- Hosted deck preview.
- Simple live session state for polling.

MVP skill set:

- Title slide.
- Section divider.
- Narrative outline.
- Two-column comparison.
- Step reveal.
- Data/chart slide.
- Image hero.
- Interactive poll or check.
- Closing summary.

MVP non-goals:

- Replacing all of PowerPoint.
- Full visual drag-and-drop editor.
- Real-time collaboration.
- Deep LMS or enterprise integrations.
- Supporting every possible Slidev feature.
- Perfect PowerPoint round-tripping.

## Product Principles

1. Preserve Slidev's ceiling.
2. Hide complexity until the user wants it.
3. Skills should create opinionated, high-quality slide patterns.
4. Web components are a core advantage, not an add-on.
5. AI should increase ambition, not just reduce time.
6. Output should stay editable as real Slidev source.
7. Generated decks must pass visual quality checks.
8. The theme contract should unify taste without limiting Slidev's ceiling.
9. Hosted interactivity should be simple, native-feeling, and optional.

## Initial Architecture

Core layers:

- Brief: user intent, audience, tone, source material, constraints.
- Deck plan: ordered narrative structure.
- Skill plan: selected skills for each slide or section.
- Theme contract: `product/theme/theme.json` design tokens and generation rules.
- Slidev project: `slides.md`, components, styles, assets, and config.
- Source editor: targeted updates to native Slidev files.
- Component library: reusable Vue/CSS blocks.
- Quality checker: validates fit, layout, assets, and export readiness.
- Hosting server: serves decks and creates live sessions.
- Session state: lightweight realtime state for polls, reveals, and audience interactions.

Core entities:

- Deck
- Slide
- Skill
- Component
- Theme
- Asset
- GenerationRun
- QualityReport
- HostedDeck
- LiveSession
- InteractionState

## First Build Path

1. Keep this folder as the golden Slidev prototype.
2. Use `product/theme/theme.json` as the unified design contract.
3. Define the first 8 to 10 skills.
4. Treat `StepReveal`, `QuickPoll`, and `DesmosEmbed` as initial component examples.
5. Add a native Slidev project scaffolder.
6. Add a generation prompt that chooses skills and writes `slides.md`.
7. Run the fit checker after generation.
8. Add targeted revision prompts that edit existing Slidev files.
9. Add a minimal web UI for brief, outline, generate, preview, and revise.

## Success Metrics

Qualitative:

- A user can make a deck that feels meaningfully better than default presentation software.
- The generated slides use interaction or web-native components where appropriate.
- The user does not need to understand Slidev before getting value.
- A technical user can still inspect and edit the Slidev source.

Product:

- Deck generated.
- Preview opened.
- Quality check passed.
- Revision requested.
- Component used.
- Export completed.
- Deck duplicated or remixed.

## Open Decisions

- How much UI editing should exist before a full visual editor?
- Which first deck category should be the flagship demo: pitch deck, technical talk, product demo, or lesson?
- Should skills live as local files, database records, or package-like modules?
- What does a reusable third-party Glyde skill API look like?
- Should the web component library be bundled with Glyde or independently installable for Slidev users?
