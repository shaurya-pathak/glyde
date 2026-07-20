<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'

type Chapter = {
  id: string
  color: string
  pose: { x: number, y: number, z: number }
  scale?: number
  durationMs?: number
}

const props = withDefaults(defineProps<{
  slideNo: number
  chapters?: Record<number, Chapter>
}>(), {
  chapters: () => ({}),
})

const fallbackChapters: Record<number, Chapter> = {
  2: { id: 'screen', color: '#29B6F6', pose: { x: 0.02, y: 0.08, z: 0 } },
  3: { id: 'camera', color: '#8B5CF6', pose: { x: 0.02, y: Math.PI - 0.42, z: 0 } },
  4: { id: 'buttons', color: '#10B981', pose: { x: 0.04, y: -1.18, z: 0 } },
  5: { id: 'connector', color: '#F97316', pose: { x: -0.72, y: 0.18, z: 0.05 } },
}

const canvas = ref<HTMLCanvasElement | null>(null)
const activeChapter = computed(() => {
  const chapters = Object.keys(props.chapters).length > 0 ? props.chapters : fallbackChapters
  return chapters[props.slideNo]
})
const visible = computed(() => Boolean(activeChapter.value))

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let phoneGroup: THREE.Group | null = null
let resizeObserver: ResizeObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null
let reducedMotionListener: ((event: MediaQueryListEvent) => void) | null = null
let animationFrame = 0
let lastFrameTime = 0
let targetScale = 1
let motionStrength = 5.2
let reducedMotion = false
const targetRotation = new THREE.Euler(0, 0, 0)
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

  const screenArt = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 4.72),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(makeScreenTexture()), transparent: true, opacity: 0.9 })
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
  for (const [x, y] of [[-0.83, 2.27], [-0.43, 2.06], [-0.83, 1.85]]) {
    const lens = new THREE.Mesh(lensGeo, lensMaterial)
    lens.rotation.x = Math.PI / 2
    lens.position.set(x, y, -0.39)
    group.add(lens)
    addHighlight('camera', lens)
  }

  const buttonMaterial = material('#30364A', { metalness: 0.6 })
  for (const [id, x, y, h] of [['buttons', -1.61, 1.22, 0.78], ['buttons', -1.61, 2.18, 0.42], ['buttons', 1.61, 1.25, 0.9]] as const) {
    const button = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.16), buttonMaterial)
    button.position.set(x, y, 0.02)
    group.add(button)
    addHighlight(id, button)
  }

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

function applyTargetFromSlide() {
  const chapter = activeChapter.value
  if (!chapter)
    return
  targetRotation.set(chapter.pose.x, chapter.pose.y, chapter.pose.z)
  targetScale = chapter.scale ?? 1
  motionStrength = 4.6 / Math.max(0.12, (chapter.durationMs ?? 900) / 1000)
  if (reducedMotion && phoneGroup) {
    phoneGroup.rotation.copy(targetRotation)
    phoneGroup.scale.setScalar(targetScale)
  }
}

function updateHighlight() {
  const chapter = activeChapter.value
  highlightMeshes.forEach((objects, id) => {
    objects.forEach((object) => {
      const mesh = object as THREE.Mesh
      const meshMaterial = mesh.material as THREE.MeshPhysicalMaterial | THREE.MeshBasicMaterial
      const selected = id === chapter?.id
      const activeColor = new THREE.Color(chapter?.color || '#29B6F6')
      object.scale.setScalar(selected ? 1.055 : 1)
      if ('color' in meshMaterial) {
        if (!mesh.userData.baseColor)
          mesh.userData.baseColor = meshMaterial.color.clone()
        const baseColor = mesh.userData.baseColor as THREE.Color
        meshMaterial.color.copy(selected ? activeColor.clone().lerp(baseColor, 0.22) : baseColor)
      }
      if ('emissive' in meshMaterial) {
        meshMaterial.emissive = new THREE.Color(selected ? chapter?.color || '#29B6F6' : '#000000')
        meshMaterial.emissiveIntensity = selected ? 0.95 : 0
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

function shortestAngleDelta(current: number, target: number) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current))
}

function animate(time: number) {
  if (!renderer || !scene || !camera || !phoneGroup)
    return

  const deltaSeconds = lastFrameTime ? Math.min(0.05, (time - lastFrameTime) / 1000) : 1 / 60
  lastFrameTime = time

  if (canvas.value) {
    const rect = canvas.value.getBoundingClientRect()
    if (canvas.value.width <= 2 || Math.abs(canvas.value.width - Math.floor(rect.width * Math.min(window.devicePixelRatio, 2))) > 2)
      resize()
  }

  const blend = reducedMotion ? 1 : 1 - Math.exp(-motionStrength * deltaSeconds)
  phoneGroup.rotation.x += (targetRotation.x - phoneGroup.rotation.x) * blend
  phoneGroup.rotation.y += shortestAngleDelta(phoneGroup.rotation.y, targetRotation.y) * blend
  phoneGroup.rotation.z += (targetRotation.z - phoneGroup.rotation.z) * blend
  const scale = phoneGroup.scale.x + (targetScale - phoneGroup.scale.x) * blend
  phoneGroup.scale.setScalar(scale)
  updateHighlight()
  renderer.render(scene, camera)
  animationFrame = requestAnimationFrame(animate)
}

watch(activeChapter, applyTargetFromSlide)

onMounted(() => {
  if (!canvas.value)
    return

  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = reducedMotionQuery.matches
  reducedMotionListener = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches
    applyTargetFromSlide()
  }
  reducedMotionQuery.addEventListener('change', reducedMotionListener)

  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true })
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
  camera.position.set(0, 0.1, 12.4)
  scene.add(new THREE.AmbientLight('#FFFFFF', 1.5))
  const key = new THREE.DirectionalLight('#FFFFFF', 2.6)
  key.position.set(2.5, 3.5, 4)
  const rim = new THREE.DirectionalLight('#7DD3FC', 1.8)
  rim.position.set(-4, 1.2, -3)
  scene.add(key, rim)

  phoneGroup = buildPhone()
  phoneGroup.rotation.set(0.02, 0.08, 0)
  scene.add(phoneGroup)
  applyTargetFromSlide()

  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas.value)
  resize()
  animationFrame = requestAnimationFrame(animate)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationFrame)
  if (reducedMotionQuery && reducedMotionListener)
    reducedMotionQuery.removeEventListener('change', reducedMotionListener)
  reducedMotionQuery = null
  reducedMotionListener = null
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
  <div
    class="iphone-keynote-stage"
    :class="{ 'is-visible': visible }"
    :data-persistent-state="activeChapter?.id || 'hidden'"
    aria-hidden="true"
  >
    <canvas ref="canvas" class="iphone-keynote-stage__canvas" />
  </div>
</template>
