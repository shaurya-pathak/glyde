<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'

type Highlight = {
  id: string
  label: string
  detail: string
  color?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    eyebrow?: string
    body?: string
    highlights?: Highlight[]
    highlightsJson?: string
    activeId?: string
    mode?: 'interactive' | 'sequence'
    autoRotate?: boolean
  }>(),
  {
    title: 'iPhone component tour',
    eyebrow: 'Three.js in Slidev',
    body: 'WebGL model, reactive Vue state, timed highlights, and clickable controls, all running as a native Slidev component.',
    activeId: '',
    mode: 'interactive',
    autoRotate: true,
    highlights: () => [
      { id: 'screen', label: 'Edge-to-edge display', detail: 'Glass surface and active UI layer.', color: '#29B6F6' },
      { id: 'camera', label: 'Camera system', detail: 'Raised lens cluster with highlightable sensors.', color: '#8B5CF6' },
      { id: 'buttons', label: 'Side controls', detail: 'Physical volume and action buttons on the chassis.', color: '#10B981' },
      { id: 'connector', label: 'USB-C connector', detail: 'Bottom port and speaker detail.', color: '#F97316' },
    ],
  }
)

const canvas = ref<HTMLCanvasElement | null>(null)
const activeIndex = ref(0)
const paused = ref(false)
const highlights = computed(() => {
  if (!props.highlightsJson)
    return props.highlights

  try {
    return JSON.parse(atob(props.highlightsJson)) as Highlight[]
  }
  catch {
    return props.highlights
  }
})
const activeHighlight = computed(() => highlights.value[activeIndex.value] || highlights.value[0])
const isSequence = computed(() => props.mode === 'sequence')
const targetPose = computed(() => {
  const poses: Record<string, { y: number, x: number, z: number }> = {
    screen: { y: 0.08, x: 0.02, z: 0 },
    camera: { y: Math.PI - 0.42, x: 0.02, z: 0 },
    buttons: { y: -1.12, x: 0.04, z: 0 },
    connector: { y: 0.18, x: -0.72, z: 0.05 },
  }
  return poses[activeHighlight.value?.id || 'screen'] || poses.screen
})

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let phoneGroup: THREE.Group | null = null
let resizeObserver: ResizeObserver | null = null
let animationFrame = 0
let cycleTimer = 0
let startedAt = performance.now()
const highlightMeshes = new Map<string, THREE.Object3D[]>()

function roundedBox(width: number, height: number, radius: number, depth: number) {
  const x = -width / 2
  const y = -height / 2
  const shape = new THREE.Shape()
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 16,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  }).center()
}

function material(color: string, options: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0.35,
    clearcoat: 0.7,
    clearcoatRoughness: 0.24,
    ...options,
  })
}

function addHighlight(id: string, object: THREE.Object3D) {
  const meshes = highlightMeshes.get(id) || []
  meshes.push(object)
  highlightMeshes.set(id, meshes)
}

function buildPhone() {
  const group = new THREE.Group()
  const body = new THREE.Mesh(roundedBox(3.05, 6.25, 0.52, 0.36), material('#1A1E2E', { metalness: 0.55 }))
  body.rotation.y = Math.PI
  group.add(body)

  const screen = new THREE.Mesh(roundedBox(2.72, 5.72, 0.38, 0.035), material('#050816', {
    emissive: '#0B1026',
    emissiveIntensity: 0.45,
    metalness: 0.05,
    roughness: 0.18,
  }))
  screen.position.z = 0.225
  group.add(screen)
  addHighlight('screen', screen)

  const island = new THREE.Mesh(roundedBox(0.82, 0.22, 0.11, 0.02), material('#000000', { roughness: 0.3 }))
  island.position.set(0, 2.55, 0.255)
  group.add(island)
  addHighlight('screen', island)

  const gradient = new THREE.CanvasTexture(makeScreenTexture())
  const screenArt = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 4.72),
    new THREE.MeshBasicMaterial({ map: gradient, transparent: true, opacity: 0.9 })
  )
  screenArt.position.z = 0.248
  screenArt.position.y = -0.28
  group.add(screenArt)
  addHighlight('screen', screenArt)

  const cameraPlate = new THREE.Mesh(roundedBox(1.16, 1.16, 0.24, 0.13), material('#23283A', { metalness: 0.45 }))
  cameraPlate.position.set(-0.63, 2.05, -0.27)
  group.add(cameraPlate)
  addHighlight('camera', cameraPlate)

  const lensMaterial = material('#070A12', { roughness: 0.14, metalness: 0.1, clearcoat: 1 })
  const lensGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.09, 48)
  const lensPositions = [[-0.83, 2.27], [-0.43, 2.06], [-0.83, 1.85]]
  lensPositions.forEach(([x, y]) => {
    const lens = new THREE.Mesh(lensGeo, lensMaterial)
    lens.rotation.x = Math.PI / 2
    lens.position.set(x, y, -0.39)
    group.add(lens)
    addHighlight('camera', lens)
  })

  const buttonMaterial = material('#30364A', { metalness: 0.6 })
  const volume = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.16), buttonMaterial)
  volume.position.set(-1.61, 1.22, 0.02)
  group.add(volume)
  addHighlight('buttons', volume)

  const action = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.16), buttonMaterial)
  action.position.set(-1.61, 2.18, 0.02)
  group.add(action)
  addHighlight('buttons', action)

  const power = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.16), buttonMaterial)
  power.position.set(1.61, 1.25, 0.02)
  group.add(power)
  addHighlight('buttons', power)

  const connector = new THREE.Mesh(roundedBox(0.56, 0.13, 0.06, 0.035), material('#090B12', { roughness: 0.28 }))
  connector.rotation.x = Math.PI / 2
  connector.position.set(0, -3.16, 0.2)
  group.add(connector)
  addHighlight('connector', connector)

  for (let index = 0; index < 8; index += 1) {
    const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 18), material('#050816'))
    speaker.rotation.x = Math.PI / 2
    speaker.position.set(index < 4 ? -0.78 + index * 0.16 : 0.3 + (index - 4) * 0.16, -3.14, 0.205)
    group.add(speaker)
    addHighlight('connector', speaker)
  }

  return group
}

function makeScreenTexture() {
  const textureCanvas = document.createElement('canvas')
  textureCanvas.width = 512
  textureCanvas.height = 900
  const context = textureCanvas.getContext('2d')
  if (!context)
    return textureCanvas

  const gradient = context.createLinearGradient(0, 0, 512, 900)
  gradient.addColorStop(0, '#0EA5E9')
  gradient.addColorStop(0.52, '#172554')
  gradient.addColorStop(1, '#7C3AED')
  context.fillStyle = gradient
  context.fillRect(0, 0, 512, 900)
  context.fillStyle = 'rgba(255,255,255,0.92)'
  context.fillRect(70, 570, 372, 54)
  context.fillRect(70, 648, 210, 54)
  context.fillStyle = 'rgba(255,255,255,0.28)'
  context.beginPath()
  context.arc(356, 222, 94, 0, Math.PI * 2)
  context.fill()
  return textureCanvas
}

function updateHighlight() {
  const active = activeHighlight.value
  highlightMeshes.forEach((objects, id) => {
    objects.forEach((object) => {
      const mesh = object as THREE.Mesh
      const meshMaterial = mesh.material as THREE.MeshPhysicalMaterial | THREE.MeshBasicMaterial
      const selected = id === active?.id
      const activeColor = new THREE.Color(active?.color || '#29B6F6')
      object.scale.setScalar(selected ? 1.045 : 1)
      if ('color' in meshMaterial) {
        if (!mesh.userData.baseColor)
          mesh.userData.baseColor = meshMaterial.color.clone()
        const baseColor = mesh.userData.baseColor as THREE.Color
        meshMaterial.color.copy(selected ? activeColor.clone().lerp(baseColor, 0.28) : baseColor)
      }
      if ('emissive' in meshMaterial) {
        meshMaterial.emissive = new THREE.Color(selected ? active?.color || '#29B6F6' : '#000000')
        meshMaterial.emissiveIntensity = selected ? 0.8 : 0
      }
      if ('opacity' in meshMaterial && meshMaterial.transparent)
        meshMaterial.opacity = selected ? 1 : 0.86
    })
  })
}

function resize() {
  if (!canvas.value || !renderer || !camera)
    return

  const rect = canvas.value.getBoundingClientRect()
  const width = Math.max(1, Math.floor(rect.width))
  const height = Math.max(1, Math.floor(rect.height))
  renderer.setSize(width, height, false)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

function animate(now: number) {
  if (!renderer || !scene || !camera || !phoneGroup)
    return

  const elapsed = (now - startedAt) / 1000
  if (isSequence.value) {
    const settle = Math.min(1, elapsed / 1.35)
    const eased = 1 - Math.pow(1 - settle, 3)
    phoneGroup.rotation.y = -0.95 + (targetPose.value.y + 0.95) * eased
    phoneGroup.rotation.x = 0.12 + (targetPose.value.x - 0.12) * eased
    phoneGroup.rotation.z = targetPose.value.z * eased
  }
  else if (props.autoRotate && !paused.value) {
    phoneGroup.rotation.y = elapsed * 0.62
    phoneGroup.rotation.x = Math.sin(elapsed * 0.7) * 0.08
  }

  if (!isSequence.value && now - cycleTimer > 2800 && !paused.value) {
    activeIndex.value = (activeIndex.value + 1) % highlights.value.length
    cycleTimer = now
  }

  updateHighlight()
  renderer.render(scene, camera)
  animationFrame = requestAnimationFrame(animate)
}

function selectHighlight(index: number) {
  activeIndex.value = index
  cycleTimer = performance.now()
}

onMounted(() => {
  if (!canvas.value)
    return

  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true })
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
  camera.position.set(0, 0.1, 12.4)

  const ambient = new THREE.AmbientLight('#FFFFFF', 1.5)
  const key = new THREE.DirectionalLight('#FFFFFF', 2.6)
  key.position.set(2.5, 3.5, 4)
  const rim = new THREE.DirectionalLight('#7DD3FC', 1.8)
  rim.position.set(-4, 1.2, -3)
  scene.add(ambient, key, rim)

  phoneGroup = buildPhone()
  phoneGroup.rotation.y = isSequence.value ? -0.95 : -0.45
  phoneGroup.position.x = isSequence.value ? 0 : 0.35
  scene.add(phoneGroup)
  if (props.activeId) {
    const nextIndex = highlights.value.findIndex(highlight => highlight.id === props.activeId)
    activeIndex.value = nextIndex >= 0 ? nextIndex : 0
  }

  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas.value)
  resize()
  cycleTimer = performance.now()
  startedAt = performance.now()
  animationFrame = requestAnimationFrame(animate)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationFrame)
  clearInterval(cycleTimer)
  resizeObserver?.disconnect()
  renderer?.dispose()
  scene?.traverse((object) => {
    const mesh = object as THREE.Mesh
    mesh.geometry?.dispose?.()
    const meshMaterial = mesh.material as THREE.Material | THREE.Material[] | undefined
    if (Array.isArray(meshMaterial))
      meshMaterial.forEach(item => item.dispose())
    else
      meshMaterial?.dispose?.()
  })
})
</script>

<template>
  <section class="iphone-spin" :class="{ 'iphone-spin--sequence': isSequence }">
    <canvas ref="canvas" class="iphone-spin__canvas" />

    <div class="iphone-spin__copy">
      <p class="iphone-spin__eyebrow">{{ eyebrow }}</p>
      <h1>{{ title }}</h1>
      <p>{{ body }}</p>
    </div>

    <div class="iphone-spin__panel" @mouseenter="paused = !isSequence" @mouseleave="paused = false">
      <p class="iphone-spin__eyebrow">Active component</p>
      <h2>{{ activeHighlight.label }}</h2>
      <p>{{ activeHighlight.detail }}</p>

      <div v-if="!isSequence" class="iphone-spin__controls">
        <button
          v-for="(highlight, index) in highlights"
          :key="highlight.id"
          type="button"
          class="iphone-spin__control"
          :class="{ 'is-active': activeIndex === index }"
          @click="selectHighlight(index)"
        >
          <span :style="{ background: highlight.color || '#29B6F6' }" />
          {{ highlight.label }}
        </button>
      </div>
    </div>
  </section>
</template>
