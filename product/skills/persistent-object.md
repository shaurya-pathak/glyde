# Persistent Object Skill

Use a persistent object when one product, diagram, model, or visual metaphor carries a sequence across slides.

- Mount the object once in `global-bottom.vue` or `global-top.vue`.
- Read navigation with `useNav()` from `@slidev/client`.
- Map pages to named states, then tween the existing object, camera, and highlights. Never key, remount, or rebuild the persistent component between states.
- Put the stage below slide content unless the object must intentionally overlap it.
- Reserve stable safe areas for copy so the object does not collide with narration.
- Use restrained slide-copy transitions; continuity should come from the object itself.
- Honor `prefers-reduced-motion` by snapping to the destination state.
- Use `slidev export --per-slide` when the exported frame depends on navigation state.

For separate stateless elements, `transition: view-transition` plus a shared `view-transition-name` can create a visual morph, but it does not preserve live component state.
