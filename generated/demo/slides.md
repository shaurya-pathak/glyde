---
theme: default
title: "web-native presentations"
titleTemplate: '%s'
author: "Glyde"
glydeAudience: "Product and engineering leaders"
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
    <p class="glyde-eyebrow">web-native presentation system</p>
    <h1>web-native presentations</h1>
    <p>Show how Glyde raises the quality ceiling for web-native presentations.</p>
    <div class="flex gap-3 mt-7 flex-wrap">
      <span class="glyde-pill">Speaker-led</span>
      <span class="glyde-pill">Persistent objects</span>
      <span class="glyde-pill">Editable Slidev</span>
    </div>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">runtime evidence</p>
    <h2 class="!mt-2">One editable source, full web capability.</h2>
    <p class="!mb-0">Slidev renders the markdown, Vue components, charts, and live interactions directly.</p>
  </div>
</section>

---
class: px-12 py-10 glyde-slide
---

# Three Quality Levers

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">intent</p>
    <h3>Audience before outline</h3>
    <p>Vocabulary, density, and evidence follow the people making the decision.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">visuals</p>
    <h3>Evidence carries the claim</h3>
    <p>Charts, diagrams, product UI, and live components replace walls of explanation.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">continuity</p>
    <h3>Objects survive the cut</h3>
    <p>A single global layer keeps live DOM or WebGL state while the story advances.</p>
  </div>
</div>

---
class: px-12 py-10 glyde-slide
---

<section class="glyde-slide px-10 py-8">
  <EvidenceChart
    title="Copy budget follows delivery mode"
    takeaway="Speaker-led slides target 65 or fewer visible words."
    unit=" words"
    source="Glyde presentation quality contract"
    :data='[{"label":"Presented","value":65,"color":"#3057D5"},{"label":"Viewed","value":100,"color":"#8B5CF6"}]'
  />
</section>

---
class: px-10 py-8 glyde-slide
---

<section class="glyde-steps-proof">
  <h1>Authoring Sequence</h1>
  <div class="glyde-steps-proof__grid">
  <StepReveal
    title="From intent to deck"
    :steps='[{"label":"Frame","body":"Confirm audience, delivery mode, evidence, and desired decision."},{"label":"Compose","body":"Choose the visual form before adding supporting copy."},{"label":"Edit","body":"Remove repetition, test motion, and verify every source."}]'
  ></StepReveal>
  <div class="glyde-card">
    <p class="glyde-eyebrow">implementation note</p>
    <h3>The interaction is a normal Vue component.</h3>
    <p>The generated markdown can pass structured props into trusted components.</p>
  </div>
  </div>
</section>

---
class: px-12 py-10 glyde-slide
---

# Choose the Next Proof

<div class="grid grid-cols-[0.9fr_1.1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">audience signal</p>
    <h3>Which capability should we inspect?</h3>
    <p>Audience input changes the next beat of the live demo.</p>
  </div>
  <QuickPoll
    poll-id="glyde-mvp-priority"
    question="Which capability should we inspect?"
    :options='["Audience-aware planning","Persistent object transitions","Visual quality checks"]'
    live
  ></QuickPoll>
</div>

---
class: px-12 py-10 glyde-slide
---

# A Clearer Quality Bar

<div class="grid grid-cols-[1fr_1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">takeaway</p>
    <h3>The deck is native Slidev.</h3>
    <p>Glyde keeps Slidev editable while enforcing stronger intent, evidence, visuals, and continuity.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">ready to show</p>
    <ul>
      <li>Ask audience and delivery mode first</li>
      <li>Use sourced visuals to carry the argument</li>
      <li>Keep meaningful objects alive across slides</li>
    </ul>
  </div>
</div>
