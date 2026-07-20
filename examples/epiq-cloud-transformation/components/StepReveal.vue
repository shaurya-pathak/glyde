<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  title: string
  steps: Array<{
    label: string
    body: string
  }>
}>()

const visibleCount = ref(1)

const clampedCount = computed(() => Math.min(visibleCount.value, props.steps.length))
const complete = computed(() => clampedCount.value >= props.steps.length)

function nextStep() {
  if (!complete.value)
    visibleCount.value += 1
}

function previousStep() {
  if (visibleCount.value > 1)
    visibleCount.value -= 1
}

function reset() {
  visibleCount.value = 1
}
</script>

<template>
  <div class="step-reveal">
    <div class="step-reveal__header">
      <div>
        <div class="step-reveal__eyebrow">guided reveal</div>
        <h3>{{ title }}</h3>
      </div>
      <div class="step-reveal__meter">{{ clampedCount }} / {{ steps.length }}</div>
    </div>

    <div class="step-reveal__list">
      <article
        v-for="(step, index) in steps"
        :key="`${step.label}-${index}`"
        class="step-reveal__card"
        :class="{ 'is-visible': index < clampedCount, 'is-hidden': index >= clampedCount }"
      >
        <div class="step-reveal__index">{{ index + 1 }}</div>
        <div>
          <h4>{{ step.label }}</h4>
          <p v-if="index < clampedCount">{{ step.body }}</p>
        </div>
      </article>
    </div>

    <div class="step-reveal__actions">
      <button class="step-reveal__action" @click="previousStep" :disabled="visibleCount === 1">Back</button>
      <button class="step-reveal__action step-reveal__action--primary" @click="nextStep" :disabled="complete">
        Next reveal
      </button>
      <button class="step-reveal__action" @click="reset">Reset</button>
    </div>
  </div>
</template>
