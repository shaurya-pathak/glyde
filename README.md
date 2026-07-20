# Glyde

Glyde is a local-first product layer for generating, previewing, and hosting native Slidev decks with reusable interactive components.

Glyde is an independent project built on [Slidev](https://github.com/slidevjs/slidev); it is not a source-code fork of Slidev. Slidev is MIT-licensed and remains the presentation runtime and source format.

The repo is organized around product primitives, not a single presentation:

- `product/` contains the reusable Glyde kit: Vue components, shared styles, theme contract, and generation skills.
- `examples/` contains hand-authored reference decks that prove quality and component behavior.
- `generated/` contains decks emitted by the generator.
- `scripts/` contains product workflows such as deck generation and visual checks.
- `server/` contains the hosted-session prototype for live audience state.

## Workflows

Generate the Week 1 foundation proof:

```bash
npm run week1:generate
```

Build the Week 1 proof:

```bash
npm run week1:build
```

Preview the Week 1 proof:

```bash
npm run week1:preview
```

Generate the Epiq company deck from a reusable theme:

```bash
npm run epiq:generate
```

Build and check the Epiq deck for viewport overflow:

```bash
npm run epiq:check-fit
```

Preview the Epiq deck:

```bash
npm run epiq:preview
```

Generate a native Slidev deck:

```bash
npm run glyde:generate -- \
  --audience "Product and engineering leaders" \
  --delivery presented \
  --slug demo \
  --brief "Show how Glyde raises the quality ceiling for web-native presentations."
```

Audience and delivery mode are required. Use `presented` for a speaker-led deck and `viewed` for a self-guided deck.

Preview the generated demo:

```bash
npm run glyde:dev
```

Preview the reference deck:

```bash
npm run dev
```

Start the live-session server:

```bash
npm run glyde:server
```

The session server is a local prototype with permissive CORS and no authentication. Do not expose it to untrusted networks without adding access control, origin restrictions, persistence, and abuse protections.

Create a live session:

```bash
curl -X POST http://localhost:4177/api/sessions
```

Open the presenter deck with the returned session ID:

```text
http://localhost:3030/?sessionId=<sessionId>&serverUrl=http://localhost:4177
```

Open the audience page with the returned join code:

```text
http://localhost:4177/join/<joinCode>
```

## Product Boundaries

Slidev markdown remains the output format. Glyde owns the generation workflow, reusable component library, theme contract, quality checks, and hosted session state.

Reference decks should demonstrate taste and capability. Generated decks should prove repeatability. Product code should live in `product/`, `scripts/`, and `server/`.

## Presentation quality workflow

Glyde starts with two questions, in order:

1. Who is the audience?
2. Will the deck be presented live or viewed asynchronously?

Those answers change copy density, context, pacing, and how much belongs in speaker notes. The shared [presentation quality contract](product/guidance/presentation-quality.md) then applies four defaults:

- One clear claim per slide; no repeated summaries or formulaic AI phrasing.
- Charts for sourced quantitative comparisons and visuals for qualitative proof.
- Meaningful visuals on at least half of substantive slides.
- Persistent objects for sequences where continuity improves the story.

The Studio quality report checks intent metadata, mode-specific density, visual coverage, long lists, unsupported numeric claims, and phrases such as “unlock the power” or “game-changing.”

## Persistent objects between slides

Slide content is normally mounted per page. A live object that must retain DOM, canvas, video, or WebGL state belongs in Slidev’s single-instance [`global-top.vue` or `global-bottom.vue` layer](https://sli.dev/features/global-layers).

Glyde’s iPhone sequence generates a page-to-state map from the fixture and mounts one `IPhoneKeynoteStage`. Navigation changes its pose, scale, color, and highlight without recreating the Three.js scene. Motion is time-based and snaps to the destination when the viewer requests reduced motion.

Use `global-bottom.vue` when slide copy should sit above the object and `global-top.vue` for intentional overlap. Export navigation-driven global layers with `slidev export --per-slide`.

## Week 1 Milestone

The Week 1 proof lives in `fixtures/week-1-equation.json` and generates `generated/week-1-equation/`.

It demonstrates:

- JSON deck description as input.
- Native Slidev markdown as output.
- Product components copied from `product/components/`.
- Interactive equation proof using `DesmosEmbed`.
- Successful Slidev build through `npm run week1:build`.

## Company Theme Example

The Epiq example demonstrates the product path for company-specific decks:

- `themes/epiq/theme.json` captures the reusable brand and generation contract.
- `fixtures/epiq-cloud-transformation.json` captures the structured deck description.
- `generated/epiq-cloud-transformation/` is generated Slidev output.
- `npm run epiq:check-fit` builds the deck and verifies that slides do not overflow the viewport.

## Optional integrations

The Desmos component requires your own API key. Copy `.env.example` to `.env`, set `VITE_DESMOS_API_KEY`, and follow the [Desmos API terms](https://www.desmos.com/api). Glyde does not ship an API credential.

## Project status and trademarks

Glyde is experimental software. The Epiq and iPhone examples are unofficial demonstrations based on public materials. Glyde is not affiliated with, endorsed by, or sponsored by Epiq, Apple, Desmos, or the Slidev maintainers. Product names and trademarks belong to their respective owners.

## License

[MIT](LICENSE) © 2026 Shaurya Pathak.
