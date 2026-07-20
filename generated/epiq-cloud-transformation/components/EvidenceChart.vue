<script setup lang="ts">
import { computed } from 'vue'

type Datum = {
  label: string
  value: number
  color?: string
}

const props = withDefaults(defineProps<{
  title: string
  takeaway?: string
  data: Datum[]
  unit?: string
  source?: string
}>(), {
  takeaway: '',
  unit: '',
  source: '',
})

const chartId = `evidence-chart-${props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'chart'}`
const values = computed(() => props.data.map(item => Number(item.value) || 0))
const maximum = computed(() => Math.max(1, ...values.value))
const chartHeight = computed(() => Math.max(190, props.data.length * 58 + 26))

function barWidth(value: number) {
  return Math.max(0, (Number(value) / maximum.value) * 610)
}

function rowY(index: number) {
  return 22 + index * 58
}

function formattedValue(value: number) {
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)}${props.unit}`
}
</script>

<template>
  <figure class="evidence-chart">
    <figcaption class="evidence-chart__header">
      <div>
        <p class="evidence-chart__eyebrow">evidence</p>
        <h3 :id="`${chartId}-title`">{{ title }}</h3>
        <p v-if="takeaway" class="evidence-chart__takeaway">{{ takeaway }}</p>
      </div>
    </figcaption>

    <svg
      class="evidence-chart__plot"
      :viewBox="`0 0 860 ${chartHeight}`"
      :style="{ aspectRatio: `860 / ${chartHeight}` }"
      role="img"
      :aria-labelledby="`${chartId}-title ${chartId}-description`"
    >
      <desc :id="`${chartId}-description`">
        {{ data.map(item => `${item.label}: ${formattedValue(item.value)}`).join('; ') }}
      </desc>
      <g v-for="(item, index) in data" :key="item.label" :transform="`translate(0 ${rowY(index)})`">
        <text class="evidence-chart__label" x="0" y="22">{{ item.label }}</text>
        <rect class="evidence-chart__track" x="190" y="0" width="610" height="30" rx="8" />
        <rect
          class="evidence-chart__bar"
          x="190"
          y="0"
          :width="barWidth(item.value)"
          height="30"
          rx="8"
          :fill="item.color || 'var(--glyde-primary, #3057D5)'"
        />
        <text class="evidence-chart__value" x="820" y="22" text-anchor="end">{{ formattedValue(item.value) }}</text>
      </g>
    </svg>

    <p v-if="source" class="evidence-chart__source">Source: {{ source }}</p>
  </figure>
</template>

<style scoped>
.evidence-chart {
  width: 100%;
  margin: 0;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 1.25rem;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.1);
  padding: 1.4rem 1.55rem 1rem;
}

.evidence-chart__header h3 {
  margin: 0.25rem 0 0;
  color: var(--glyde-text, #0f172a);
  font-size: 1.65rem;
  line-height: 1.08;
}

.evidence-chart__eyebrow,
.evidence-chart__source {
  margin: 0;
  color: var(--glyde-muted, #64748b);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.evidence-chart__takeaway {
  margin: 0.45rem 0 0;
  color: var(--glyde-muted, #64748b);
  font-size: 0.92rem;
}

.evidence-chart__plot {
  display: block;
  width: 100%;
  max-height: 18rem;
  margin-top: 1rem;
  overflow: visible;
}

.evidence-chart__track {
  fill: rgba(148, 163, 184, 0.2);
}

.evidence-chart__bar {
  transition: width 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.evidence-chart__label,
.evidence-chart__value {
  fill: var(--glyde-text, #0f172a);
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  font-size: 18px;
  font-weight: 700;
}

.evidence-chart__source {
  margin-top: 0.6rem;
  letter-spacing: 0.02em;
  text-transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .evidence-chart__bar {
    transition: none;
  }
}
</style>
