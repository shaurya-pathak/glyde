<script setup lang="ts">
import { computed, ref } from 'vue'

type Scenario = {
  label: string
  platform: string
  focus: string
  value: number
  risk: number
  speed: number
}

const props = withDefaults(
  defineProps<{
    title?: string
    eyebrow?: string
    scenarios: Scenario[]
  }>(),
  {
    title: 'Transformation cockpit',
    eyebrow: 'Vite + Vue proof',
  }
)

const activeIndex = ref(0)
const complexity = ref(62)

const activeScenario = computed(() => props.scenarios[activeIndex.value] || props.scenarios[0])
const readiness = computed(() => {
  const scenario = activeScenario.value
  if (!scenario)
    return 0

  const weighted = scenario.value * 0.44 + scenario.speed * 0.34 + (100 - scenario.risk) * 0.22
  const complexityDrag = (complexity.value - 50) * 0.24
  return Math.max(12, Math.min(98, Math.round(weighted - complexityDrag)))
})
const timelineWeeks = computed(() => {
  const scenario = activeScenario.value
  if (!scenario)
    return 0

  return Math.max(8, Math.round(34 - scenario.speed * 0.16 + complexity.value * 0.18))
})
const governanceLoad = computed(() => Math.max(18, Math.min(94, Math.round(complexity.value * 0.62 + activeScenario.value.risk * 0.28))))
const bars = computed(() => [
  { label: 'Readiness', value: readiness.value },
  { label: 'Speed', value: activeScenario.value.speed },
  { label: 'Risk control', value: 100 - activeScenario.value.risk },
  { label: 'Governance', value: governanceLoad.value },
])
</script>

<template>
  <section class="vite-showcase">
    <div class="vite-showcase__intro">
      <p class="vite-showcase__eyebrow">{{ eyebrow }}</p>
      <h2>{{ title }}</h2>
      <p>
        This slide is not static markup. It is a local Vue component running inside
        Slidev on Vite, with props, state, computed metrics, and reactive UI.
      </p>
    </div>

    <div class="vite-showcase__workspace">
      <div class="vite-showcase__tabs" role="tablist" aria-label="Transformation scenarios">
        <button
          v-for="(scenario, index) in scenarios"
          :key="scenario.label"
          class="vite-showcase__tab"
          :class="{ 'is-active': activeIndex === index }"
          type="button"
          @click="activeIndex = index"
        >
          <span>{{ scenario.platform }}</span>
          {{ scenario.label }}
        </button>
      </div>

      <div class="vite-showcase__panel">
        <div>
          <p class="vite-showcase__eyebrow">{{ activeScenario.focus }}</p>
          <h3>{{ activeScenario.platform }}</h3>
          <p>
            Move the complexity control or switch scenarios. The numbers, bars,
            and recommendation update immediately.
          </p>
        </div>

        <label class="vite-showcase__slider">
          <span>Program complexity</span>
          <input v-model.number="complexity" min="20" max="92" type="range">
          <strong>{{ complexity }}</strong>
        </label>

        <div class="vite-showcase__metrics">
          <div>
            <strong>{{ readiness }}%</strong>
            <span>Transformation readiness</span>
          </div>
          <div>
            <strong>{{ timelineWeeks }}</strong>
            <span>Estimated weeks</span>
          </div>
        </div>

        <div class="vite-showcase__bars">
          <div v-for="bar in bars" :key="bar.label" class="vite-showcase__bar-row">
            <span>{{ bar.label }}</span>
            <div class="vite-showcase__bar-track">
              <div class="vite-showcase__bar-fill" :style="{ width: `${bar.value}%` }" />
            </div>
            <strong>{{ bar.value }}%</strong>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
