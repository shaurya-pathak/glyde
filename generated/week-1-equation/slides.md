---
theme: default
title: "Week 1 Foundation: Interactive Linear Functions"
titleTemplate: '%s'
author: "Glyde"
glydeAudience: "Secondary-school learners encountering slope-intercept form"
glydeDeliveryMode: "presented"
download: false
fonts:
  sans: Inter
  mono: IBM Plex Mono
drawings:
  enabled: true
defaults:
  transition: slide-left
  layout: default
---

<style>
:root {
  --glyde-primary: #010ED0;
  --glyde-surface: #FFFFFF;
  --glyde-text: #0A0D31;
  --glyde-muted: #5F6567;
  --glyde-accent: #DEE0FF;
}
.glyde-slide {
  color: var(--glyde-text);
  box-sizing: border-box;
}
.glyde-title-slide {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 2rem;
  align-items: center;
  height: 100%;
  padding: 2.4rem 3rem;
}
.glyde-title-slide h1 {
  font-size: 3.15rem;
  line-height: 0.98;
  margin: 0 0 1.25rem;
}
.glyde-title-slide h2 {
  font-size: 1.8rem;
  line-height: 1.08;
}
.glyde-title-slide p {
  font-size: 1rem;
  line-height: 1.38;
}
.glyde-eyebrow {
  color: var(--glyde-primary);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.glyde-card {
  background: var(--glyde-surface);
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 16px;
  padding: 1.25rem;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.1);
}
.glyde-pill {
  display: inline-flex;
  border-radius: 999px;
  background: var(--glyde-primary);
  color: white;
  padding: 0.55rem 0.85rem;
  font-weight: 800;
}
.glyde-equation {
  font-family: "IBM Plex Mono", ui-monospace, monospace;
  font-size: 2.45rem;
  line-height: 1;
}
.glyde-equation-proof {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.glyde-equation-proof h1 {
  font-size: 2.45rem;
  line-height: 1;
  margin: 0 0 1rem;
}
.glyde-equation-proof__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.74fr) minmax(0, 1.26fr);
  gap: 1.15rem;
  align-items: stretch;
  min-height: 0;
  flex: 1;
}
.glyde-equation-proof .glyde-card {
  align-self: start;
  padding: 1rem;
}
.glyde-equation-proof .equation-strip {
  gap: 0.55rem;
}
.glyde-equation-proof .equation-pill {
  font-size: 0.78rem;
  padding: 0.42rem 0.62rem;
}
.glyde-equation-proof .desmos-shell__header {
  padding: 0.72rem 0.85rem 0.45rem;
}
.glyde-equation-proof .desmos-shell__header h3 {
  font-size: 1.28rem;
}
.glyde-equation-proof .desmos-shell__header p {
  font-size: 0.82rem;
  line-height: 1.25;
}
.glyde-equation-proof .desmos-shell__reset {
  padding: 0.45rem 0.75rem;
  font-size: 0.82rem;
}
.glyde-equation-proof .desmos-shell__frame {
  margin: 0 0.85rem 0.85rem;
  border-radius: 0.8rem;
}
.glyde-steps-proof {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.glyde-steps-proof h1 {
  font-size: 2.3rem;
  line-height: 1;
  margin: 0 0 1rem;
}
.glyde-steps-proof__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 1rem;
  min-height: 0;
}
.glyde-steps-proof .step-reveal__header {
  padding: 0.65rem 0.8rem 0.25rem;
}
.glyde-steps-proof .step-reveal__header h3 {
  font-size: 1.25rem;
}
.glyde-steps-proof .step-reveal__list {
  gap: 0.42rem;
  padding: 0 0.75rem 0.55rem;
}
.glyde-steps-proof .step-reveal__card {
  grid-template-columns: 1.65rem 1fr;
  gap: 0.55rem;
  padding: 0.52rem 0.62rem;
}
.glyde-steps-proof .step-reveal__index {
  width: 1.55rem;
  height: 1.55rem;
  font-size: 0.8rem;
}
.glyde-steps-proof .step-reveal__card h4 {
  font-size: 0.86rem;
}
.glyde-steps-proof .step-reveal__card p {
  font-size: 0.76rem;
  line-height: 1.18;
}
.glyde-steps-proof .step-reveal__actions {
  padding: 0 0.75rem 0.62rem;
}
</style>

<section class="glyde-slide glyde-title-slide">
  <div>
    <p class="glyde-eyebrow">week 1 milestone</p>
    <h1>JSON to interactive equations</h1>
    <p>This deck proves that Glyde can take a JSON deck description, output native Slidev markdown, and render reusable Vue components.</p>
    <div class="flex gap-3 mt-7 flex-wrap">
      <span class="glyde-pill">JSON input</span>
      <span class="glyde-pill">Native Slidev</span>
      <span class="glyde-pill">Vue component proof</span>
    </div>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">runtime evidence</p>
    <h2 class="!mt-2">The source is structured. The output stays editable.</h2>
    <p class="!mb-0">Glyde owns the generation workflow while Slidev remains the presentation format.</p>
  </div>
</section>

---
class: px-12 py-10 glyde-slide
---

# Foundation Checks

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">controlled render</p>
    <h3>Slidev is the runtime</h3>
    <p>The generated project builds through the normal Slidev CLI instead of a custom viewer.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">structured source</p>
    <h3>JSON drives the deck</h3>
    <p>Slide type, copy, props, and equation settings come from this JSON file.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">reusable kit</p>
    <h3>Components come from product/</h3>
    <p>Generated decks copy the shared Glyde component kit into their own workspace.</p>
  </div>
</div>

---
class: px-10 py-8 glyde-slide
---

<section class="glyde-equation-proof">
  <h1>Equation Proof Point</h1>
  <div class="glyde-equation-proof__grid">
    <div class="glyde-card">
      <p class="glyde-eyebrow">interactive equation</p>
      <div class="glyde-equation">y = mx + b</div>
      <p class="!mt-4">Move the sliders for m and b. The graph changes in place, inside the generated Slidev deck.</p>
      <div class="equation-strip mt-5">
        <span class="equation-pill">m controls slope</span>
        <span class="equation-pill">b controls intercept</span>
        <span class="equation-pill">same markdown stays editable</span>
      </div>
    </div>
    <DesmosEmbed title="Linear function explorer" subtitle="The linear preset is selected from JSON and rendered by the Vue component." preset="linear" :height="360" :show-footer="false"  />
  </div>
</section>

---
class: px-10 py-8 glyde-slide
---

<section class="glyde-steps-proof">
  <h1>Generation Pipeline</h1>
  <div class="glyde-steps-proof__grid">
  <StepReveal
    title="JSON to rendered deck"
    :steps='[{"label":"Read JSON","body":"Load the deck description and validate that it contains slides."},{"label":"Render Markdown","body":"Turn each typed slide into native Slidev markdown and Vue component props."},{"label":"Copy Product Kit","body":"Copy shared components, styles, and theme tokens into the generated deck."},{"label":"Build","body":"Use the normal Slidev build path as the final proof."}]'
  ></StepReveal>
  <div class="glyde-card">
    <p class="glyde-eyebrow">implementation note</p>
    <h3>No UI required yet.</h3>
    <p>Week 1 proves the controlled rendering foundation before adding an authoring interface.</p>
  </div>
  </div>
</section>

---
class: px-12 py-10 glyde-slide
---

# Week 1 Readiness

<div class="grid grid-cols-[1fr_1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">takeaway</p>
    <h3>This is ready to show as the foundation milestone.</h3>
    <p>The proof is intentionally small: structured input, native output, reusable component, successful build.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">ready to show</p>
    <ul>
      <li>JSON deck description exists</li>
      <li>Generated Slidev markdown exists</li>
      <li>Interactive equation component renders from props</li>
      <li>Generated deck builds with Slidev</li>
    </ul>
  </div>
</div>
