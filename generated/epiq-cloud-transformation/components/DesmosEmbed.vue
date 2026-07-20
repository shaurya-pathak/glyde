<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

type DesmosExpression = Record<string, unknown>
type Bounds = {
  left: number
  right: number
  top: number
  bottom: number
}

declare global {
  interface Window {
    Desmos?: {
      GraphingCalculator: (element: HTMLElement, options?: Record<string, unknown>) => {
        destroy?: () => void
        setExpressions: (expressions: DesmosExpression[]) => void
        getState: () => unknown
        setState: (state: unknown) => void
        setMathBounds: (bounds: Bounds) => void
      }
    }
    __desmosLoader?: Promise<void>
  }
}

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    preset?: 'linear'
    expressions?: DesmosExpression[]
    bounds?: Bounds
    height?: number | string
    expressionsCollapsed?: boolean
    showExpressions?: boolean
    showFooter?: boolean
    lockViewport?: boolean
  }>(),
  {
    title: 'Desmos exploration',
    subtitle: 'Drag the sliders and watch the graph respond.',
    preset: undefined,
    expressions: () => [],
    bounds: () => ({ left: -10, right: 10, top: 10, bottom: -10 }),
    height: 380,
    expressionsCollapsed: false,
    showExpressions: true,
    showFooter: true,
    lockViewport: false,
  }
)

const host = ref<HTMLElement | null>(null)
const ready = ref(false)
const errorMessage = ref('')
const effectiveExpressions = computed(() => {
  if (props.expressions.length > 0)
    return props.expressions
  if (props.preset === 'linear') {
    return [
      { id: 'm', latex: 'm=1', sliderBounds: { min: -4, max: 4, step: 0.5 } },
      { id: 'b', latex: 'b=0', sliderBounds: { min: -6, max: 6, step: 0.5 } },
      { id: 'line', latex: 'y=mx+b', color: '#010ED0' },
    ]
  }
  return []
})

let calculator:
  | {
      destroy?: () => void
      setExpressions: (expressions: DesmosExpression[]) => void
      getState: () => unknown
      setState: (state: unknown) => void
      setMathBounds: (bounds: Bounds) => void
    }
  | null = null
let initialState: unknown = null

function loadDesmos() {
  if (window.Desmos)
    return Promise.resolve()
  const apiKey = import.meta.env.VITE_DESMOS_API_KEY?.trim()
  if (!apiKey)
    return Promise.reject(new Error('Set VITE_DESMOS_API_KEY to enable the Desmos graph.'))
  if (!window.__desmosLoader) {
    window.__desmosLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = `https://www.desmos.com/api/v1.11/calculator.js?apiKey=${encodeURIComponent(apiKey)}`
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Desmos API'))
      document.head.appendChild(script)
    })
  }
  return window.__desmosLoader
}

function applyExpressions() {
  if (!calculator)
    return
  calculator.setExpressions(effectiveExpressions.value)
  calculator.setMathBounds(props.bounds)
}

function resetCalculator() {
  if (!calculator || !initialState)
    return
  calculator.setState(initialState)
  calculator.setMathBounds(props.bounds)
}

onMounted(async () => {
  try {
    await loadDesmos()
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'The Desmos graph could not be loaded.'
    return
  }
  if (!host.value || !window.Desmos)
    return

  calculator = window.Desmos.GraphingCalculator(host.value, {
    expressions: props.showExpressions,
    expressionsCollapsed: props.expressionsCollapsed,
    settingsMenu: false,
    zoomButtons: true,
    lockViewport: props.lockViewport,
    projectorMode: true,
  })
  applyExpressions()
  initialState = calculator.getState()
  ready.value = true
})

watch(
  () => [effectiveExpressions.value, props.bounds],
  () => {
    applyExpressions()
    if (calculator)
      initialState = calculator.getState()
  },
  { deep: true }
)

onBeforeUnmount(() => {
  calculator?.destroy?.()
  calculator = null
})
</script>

<template>
  <div class="desmos-shell">
    <div class="desmos-shell__header">
      <div>
        <div class="desmos-shell__eyebrow">interactive graph</div>
        <h3>{{ title }}</h3>
        <p>{{ subtitle }}</p>
      </div>
      <button class="desmos-shell__reset" @click="resetCalculator" :disabled="!ready">
        Reset view
      </button>
    </div>
    <div
      v-if="errorMessage"
      class="desmos-shell__frame grid place-items-center p-6 text-center"
      :style="{ height: typeof height === 'number' ? `${height}px` : height }"
      role="status"
    >
      <p>{{ errorMessage }}</p>
    </div>
    <div
      v-else
      ref="host"
      class="desmos-shell__frame"
      :style="{ height: typeof height === 'number' ? `${height}px` : height }"
    />
    <div v-if="showFooter" class="desmos-shell__footer">
      <span>Try changing the sliders for <code>m</code> and <code>b</code>.</span>
      <span>The graph updates instantly, so the class can predict before you reveal.</span>
    </div>
  </div>
</template>
