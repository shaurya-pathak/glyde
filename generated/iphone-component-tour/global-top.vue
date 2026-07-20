<script setup lang="ts">
import { useNav } from '@slidev/client'

const { currentPage } = useNav()
const chapters = {
  "2": {
    "id": "screen",
    "color": "#29B6F6",
    "pose": {
      "x": 0.02,
      "y": 0.08,
      "z": 0
    },
    "scale": 1,
    "durationMs": 850
  },
  "3": {
    "id": "camera",
    "color": "#8B5CF6",
    "pose": {
      "x": 0.02,
      "y": 2.7215926536,
      "z": 0
    },
    "scale": 1,
    "durationMs": 1100
  },
  "4": {
    "id": "buttons",
    "color": "#10B981",
    "pose": {
      "x": 0.04,
      "y": -1.18,
      "z": 0
    },
    "scale": 1,
    "durationMs": 900
  },
  "5": {
    "id": "connector",
    "color": "#F97316",
    "pose": {
      "x": -0.72,
      "y": 0.18,
      "z": 0.05
    },
    "scale": 1.04,
    "durationMs": 950
  }
}
</script>

<template>
  <IPhoneKeynoteStage :slide-no="currentPage" :chapters="chapters" />
</template>
