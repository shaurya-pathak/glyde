# Glyde Studio Decisions

## Studio Positioning

Glyde Studio is the developer-first product surface for proving that Slidev decks can feel like web apps without asking the presenter to hand-author every component, transition, and visual system.

The Studio should sell one idea clearly: Glyde turns a brief into a native Slidev project with reusable skills, reusable components, and a quality bar high enough for demos, lessons, and executive storytelling.

The current slice is intentionally template-led. Instead of presenting Glyde as a blank generic deck generator, the Studio centers three flagship templates that map directly to the product thesis.

## How To Run The Studio

Install dependencies once:

```bash
npm install
```

Run the local Studio:

```bash
npm run demo:dev
```

This syncs the built demo decks into `public/decks/` and starts the Vite Studio at:

```text
http://127.0.0.1:3040
```

Build the Studio and bundled decks:

```bash
npm run demo:build
```

Preview the production build locally:

```bash
npm run demo:preview
```

Individual decks remain inspectable as native Slidev projects:

```bash
npm run iphone:preview
npm run week1:preview
npm run epiq:preview
```

## Flagship Templates

### Persistent 3D Product Showcase

Canonical demo: `generated/iphone-component-tour/`

This template proves that a deck can maintain a persistent interactive product object across a narrative instead of resetting to static screenshots on every slide. It is the most direct "web-native slides" proof because it uses real 3D/UI components as presentation material.

Use it for:

- Product launches.
- Feature tours.
- Founder demos.
- Hardware or interface storytelling.

Studio framing:

> Build a product keynote where the object stays alive while the story moves around it.

### Interactive Classroom / Math Deck

Canonical demo: `generated/week-1-equation/`

This template proves that Glyde can produce teaching material that is more useful than a static lesson deck. It combines guided reveal structure with embedded mathematical exploration and checks for understanding.

Use it for:

- Classroom lessons.
- Workshop modules.
- Technical onboarding.
- Concept walkthroughs that benefit from live manipulation.

Studio framing:

> Turn a lesson plan into an interactive Slidev classroom with explanation, exploration, and lightweight participation.

### Animation / Web-Native Keynote

Canonical demo: `generated/epiq-cloud-transformation/`

This template proves the executive and enterprise story: Slidev can carry polished narrative rhythm, reusable company theming, animated sections, and live-capable components without becoming a one-off website.

Use it for:

- Enterprise transformation decks.
- Strategy narratives.
- Internal keynotes.
- Customer-facing explainers.

Studio framing:

> Generate a branded keynote that feels built by a front-end team but remains editable as Slidev source.

## Demo Flow

The recommended Studio demo sequence is:

1. Open the Studio and lead with the three template cards.
2. Start with the 3D product showcase to establish the ceiling: this is not a static slide generator.
3. Move to the classroom/math deck to show that interactivity can serve comprehension, not just polish.
4. End with the enterprise keynote to connect the same system to practical business storytelling.
5. Open a generated deck source file to reinforce the developer promise: the output is native Slidev, not a proprietary export.

The developer-facing proof points to repeat during the demo:

- Templates are backed by real generated Slidev workspaces.
- Components are reusable across decks.
- `theme.json` keeps generated output coherent.
- The Studio is a front door, not a replacement for source control or Slidev authoring.
- Generated decks can still be built, previewed, checked, and hosted with normal local commands.

## Implementation Decisions

- Keep native Slidev as the canonical output format: `slides.md`, Vue components, CSS, theme files, and assets.
- Treat flagship templates as product narratives, not merely sample content.
- Keep generated demo artifacts in `generated/` and synchronized static deck builds in `public/decks/`.
- Use `npm run demo:dev` as the primary Studio entrypoint because it exercises both deck sync and the Studio UI.
- Keep the first Studio developer-facing: transparent commands, visible generated paths, and clear template-to-use-case mapping.
- Prefer a small number of excellent templates over a broad gallery of generic deck types.

## Intentionally Deferred

- Full drag-and-drop slide editing.
- User accounts, billing, sharing permissions, or multi-workspace management.
- Template marketplace mechanics.
- Arbitrary custom Vue generation for every prompt.
- Production hosting, deployment configuration, and analytics.
- Heavy live-session orchestration beyond the existing MVP server direction.
- Editing `src/main.jsx`, `src/styles.css`, `server/`, `scripts/`, `product/components/`, `generated/`, or `public/decks/` as part of this docs/content slice.

## Content Contract

Any future Studio copy should preserve the same hierarchy:

1. Start with the developer-first Studio promise.
2. Show the three flagship templates as the product proof.
3. Map each template to a specific thesis demo and use case.
4. Reinforce that Glyde outputs native Slidev projects.
5. Name what is deferred so the MVP stays sharp.
