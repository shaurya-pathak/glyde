# Product Kit

This directory is the reusable Glyde kit.

- `components/` contains Slidev-ready Vue components that generated and example decks can copy into their local workspace.
- `styles/` contains shared presentation styling.
- `theme/` contains the design contract used by generation.
- `skills/` contains authoring instructions for repeatable slide patterns.
- `guidance/` contains the audience-first presentation quality contract shared across themes.

Decks should not edit these files in place for one-off presentation needs. Promote broadly useful behavior here, then regenerate or copy it into a deck workspace.

Start every authoring flow with `skills/presentation-brief.md`. For persistent scenes, mount one component in a global layer and drive its state from `useNav()`; do not remount the object on each slide. Use `EvidenceChart` only with sourced quantitative data.
