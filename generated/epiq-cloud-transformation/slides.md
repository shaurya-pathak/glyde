---
theme: default
title: "Epiq Cloud and ERP Transformation Briefing"
titleTemplate: '%s'
author: "Glyde"
glydeAudience: "Enterprise executives and technology leaders evaluating cloud and ERP modernization"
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
    <p class="glyde-eyebrow">Epiq executive briefing</p>
    <h1>Cloud and ERP transformation with less operational drag</h1>
    <p>A customer-facing story for aligning JD Edwards, Oracle Fusion, NetSuite, AWS, integration, and managed services around measurable business outcomes.</p>
    <div class="flex gap-3 mt-7 flex-wrap">
      <span class="glyde-pill">JD Edwards</span>
      <span class="glyde-pill">NetSuite</span>
      <span class="glyde-pill">AWS</span>
    </div>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">public proof points</p>
    <h2 class="!mt-2">20+ years, 98% satisfaction, 1,500+ projects.</h2>
    <p class="!mb-0">The deck turns Epiq's public site signals into a reusable generated Slidev narrative.</p>
  </div>
</section>

---
class: px-10 py-8 glyde-slide
---

<ViteShowcase
  eyebrow="Vite + Vue proof"
  title="A live transformation simulator inside the deck"
  :scenarios='[{"label":"Stabilize core operations","platform":"JD Edwards","focus":"ERP modernization","value":78,"risk":38,"speed":64},{"label":"Move finance to cloud","platform":"NetSuite","focus":"Cloud ERP","value":84,"risk":30,"speed":72},{"label":"Modernize the landing zone","platform":"AWS","focus":"Cloud operations","value":74,"risk":28,"speed":80}]'
></ViteShowcase>

---
class: px-12 py-10 glyde-slide
---

# Why Customers Engage Epiq

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">modernization</p>
    <h3>Cloud and ERP programs are now operating-model work</h3>
    <p>Epiq positions transformation around cloud, ERP, and process optimization, not isolated technical upgrades.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">platform depth</p>
    <h3>Enterprise systems need specialized partners</h3>
    <p>The service mix centers on JD Edwards, Oracle Fusion, NetSuite, AWS, integrations, migrations, and managed services.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">continuity</p>
    <h3>Implementation must connect to long-term support</h3>
    <p>The strongest story is one partner across roadmap, delivery, migration, integration, and continuous operations.</p>
  </div>
</div>

---
class: px-12 py-10 glyde-slide
---

# Epiq At A Glance

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">20+ years</p>
    <h3>Proven track record</h3>
    <p>Position experience as risk reduction for ERP and cloud transformation leaders.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">98%</p>
    <h3>Customer satisfaction</h3>
    <p>Use satisfaction as the proof point for consulting quality and post-launch responsiveness.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">1,500+</p>
    <h3>Completed projects</h3>
    <p>Translate delivery volume into confidence across complex enterprise environments.</p>
  </div>
</div>

---
class: px-10 py-8 glyde-slide
---

<section class="glyde-steps-proof">
  <h1>Transformation Model</h1>
  <div class="glyde-steps-proof__grid">
  <StepReveal
    title="Assess, modernize, operate"
    :steps='[{"label":"Assess","body":"Map the current platform, operational pain, readiness, risk, and value."},{"label":"Design","body":"Define the cloud, ERP, integration, and reporting roadmap around business outcomes."},{"label":"Modernize","body":"Deliver implementation, migration, integration, automation, and process improvements."},{"label":"Operate","body":"Support the environment after launch with managed services and continuous optimization."}]'
  ></StepReveal>
  <div class="glyde-card">
    <p class="glyde-eyebrow">narrative use</p>
    <h3>The deck sells a repeatable operating rhythm.</h3>
    <p>This turns a broad service portfolio into a simple executive sequence a buyer can remember.</p>
  </div>
  </div>
</section>

---
class: px-12 py-10 glyde-slide
---

# Service Portfolio

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="glyde-card">
    <p class="glyde-eyebrow">ERP</p>
    <h3>JD Edwards and NetSuite</h3>
    <p>Implementation, consulting, support, upgrades, and process alignment for enterprise platforms.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">cloud</p>
    <h3>AWS and migration services</h3>
    <p>Cloud readiness, migration, managed operations, cost optimization, and security posture.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">operations</p>
    <h3>Managed services</h3>
    <p>Post-launch support that keeps systems stable while business requirements keep changing.</p>
  </div>
</div>

---
class: px-12 py-10 glyde-slide
---

# Discovery Check

<div class="grid grid-cols-[0.9fr_1.1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">interactive proof</p>
    <h3>What does this buyer need first?</h3>
    <p>Use this as a live executive-workshop moment inside the generated deck.</p>
  </div>
  <QuickPoll
    poll-id="epiq-transformation-priority"
    question="Which transformation priority should Epiq lead with?"
    :options='["ERP implementation and process redesign","Cloud migration and managed operations","Integration, reporting, and automation"]'
    live
  ></QuickPoll>
</div>

---
class: px-12 py-10 glyde-slide
---

# Ready Narrative

<div class="grid grid-cols-[1fr_1fr] gap-6 mt-7">
  <div class="glyde-card">
    <p class="glyde-eyebrow">generated asset</p>
    <h3>A company-specific deck from a reusable theme.</h3>
    <p>This is not a hand-built presentation. It is a theme plus structured deck data rendered into native Slidev.</p>
  </div>
  <div class="glyde-card">
    <p class="glyde-eyebrow">ready to iterate</p>
    <ul>
      <li>Theme contract lives in themes/epiq/theme.json</li>
      <li>Deck source lives in fixtures/epiq-cloud-transformation.json</li>
      <li>Generated Slidev output lives in generated/epiq-cloud-transformation</li>
    </ul>
  </div>
</div>
