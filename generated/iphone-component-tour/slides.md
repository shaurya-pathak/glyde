---
theme: default
title: "iPhone 3D Component Tour"
titleTemplate: '%s'
author: "Glyde"
glydeAudience: "Developers, founders, and product teams evaluating web-native presentation quality"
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
    <p class="glyde-eyebrow">Vite-powered product story</p>
    <h1>A keynote-style 3D hardware tour</h1>
    <p>Each slide rotates the model to a specific iPhone component, stops there, and presents focused narration like a product keynote.</p>
    <div class="flex gap-3 mt-7 flex-wrap">
      <span class="glyde-pill">Three.js</span>
      <span class="glyde-pill">Vue state</span>
      <span class="glyde-pill">Slidev</span>
    </div>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">runtime evidence</p>
    <h2 class="!mt-2">A deck can choreograph a live 3D model.</h2>
    <p class="!mb-0">The model is rendered by WebGL inside Slidev, not exported as video or static imagery.</p>
  </div>
</section>

---
class: p-0 glyde-slide
transition: fade
---

<section class="iphone-keynote-slide">
  <div class="iphone-keynote-slide__copy">
    <p class="iphone-keynote-slide__eyebrow">01 / Display</p>
    <h1>The front glass comes alive</h1>
    <p>Slidev advances to the display chapter, the phone rotates forward, and the screen surface becomes the visual focus.</p>
  </div>
  <aside class="iphone-keynote-slide__panel">
    <p class="iphone-keynote-slide__eyebrow">Active component</p>
    <h2>Edge-to-edge display</h2>
    <p>A live screen texture, rounded glass geometry, and dynamic-island detail are grouped as one presentable component.</p>
  </aside>
</section>

---
class: p-0 glyde-slide
transition: fade
---

<section class="iphone-keynote-slide">
  <div class="iphone-keynote-slide__copy">
    <p class="iphone-keynote-slide__eyebrow">02 / Camera</p>
    <h1>The camera system turns into view</h1>
    <p>The model spins to the rear hardware and settles, giving the presenter a clean moment to explain the lens cluster.</p>
  </div>
  <aside class="iphone-keynote-slide__panel">
    <p class="iphone-keynote-slide__eyebrow">Active component</p>
    <h2>Camera system</h2>
    <p>The camera plateau and individual lens meshes are highlighted together so the rear module reads as a single feature.</p>
  </aside>
</section>

---
class: p-0 glyde-slide
transition: fade
---

<section class="iphone-keynote-slide">
  <div class="iphone-keynote-slide__copy">
    <p class="iphone-keynote-slide__eyebrow">03 / Controls</p>
    <h1>Side controls get their own beat</h1>
    <p>The chassis rotates to a side profile and pauses on the physical controls instead of hiding them in a generic render.</p>
  </div>
  <aside class="iphone-keynote-slide__panel">
    <p class="iphone-keynote-slide__eyebrow">Active component</p>
    <h2>Side controls</h2>
    <p>Volume, action, and power controls are separate meshes, so the story can isolate tactile hardware moments.</p>
  </aside>
</section>

---
class: p-0 glyde-slide
transition: fade
---

<section class="iphone-keynote-slide">
  <div class="iphone-keynote-slide__copy">
    <p class="iphone-keynote-slide__eyebrow">04 / Charging</p>
    <h1>Charging is the closing detail</h1>
    <p>The phone tips to the lower edge and stops on the connector, making the charging port the hero of the slide.</p>
  </div>
  <aside class="iphone-keynote-slide__panel">
    <p class="iphone-keynote-slide__eyebrow">Active component</p>
    <h2>USB-C and speaker detail</h2>
    <p>The bottom port and speaker openings are grouped for a clear charging and I/O story.</p>
  </aside>
</section>

---
class: px-12 py-10 glyde-slide
---

# Why This Shows Vite Power

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">choreography</p>
    <h3>Slides control the model</h3>
    <p>Each slide sets an active component, pose, highlight color, and narration through generated props.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">runtime</p>
    <h3>The render loop is live</h3>
    <p>Three.js runs inside the presentation with lighting, geometry, responsive canvas sizing, and GPU rendering.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">reuse</p>
    <h3>The pattern is reusable</h3>
    <p>A generated deck can sequence any modeled product through component-specific story slides.</p>
  </div>
</div>

---
class: px-12 py-10 glyde-slide
---

# Reusable 3D Story Pattern

<div class="grid grid-cols-[1fr_1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">ready to extend</p>
    <h3>This now behaves like a product keynote.</h3>
    <p>The same pattern can support exploded views, product configurators, annotated hardware demos, or customer-specific 3D storytelling.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">assets produced</p>
    <ul>
      <li>Reusable Vue and Three.js component in product/components/IPhoneSpin.vue</li>
      <li>Structured sequence deck in fixtures/iphone-component-tour.json</li>
      <li>Generated presentation in generated/iphone-component-tour</li>
    </ul>
  </div>
</div>
