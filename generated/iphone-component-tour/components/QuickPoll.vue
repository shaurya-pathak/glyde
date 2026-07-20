<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

type PollState = {
  pollId: string
  options: string[]
  counts: number[]
  revealed: boolean
  totalVotes: number
}

type SessionState = {
  sessionId: string
  joinCode: string
  polls: Record<string, PollState>
  participantCount: number
}

const props = withDefaults(
  defineProps<{
    pollId?: string
    question: string
    options: string[]
    correctIndex?: number
    explanation?: string
    live?: boolean
    sessionId?: string
    serverUrl?: string
  }>(),
  {
    pollId: '',
    correctIndex: -1,
    explanation: '',
    live: false,
    sessionId: '',
    serverUrl: '',
  }
)

const selectedIndex = ref<number | null>(null)
const localRevealed = ref(false)
const remotePoll = ref<PollState | null>(null)
const remoteError = ref('')
const participantId = ref('')
let socket: WebSocket | null = null

const hasAnswer = computed(() => props.correctIndex >= 0)
const pollId = computed(() => props.pollId || props.question.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'quick-poll')
const querySession = computed(() => {
  if (typeof window === 'undefined')
    return { sessionId: '', serverUrl: '' }

  const params = new URLSearchParams(window.location.search)
  return {
    sessionId: params.get('sessionId') || '',
    serverUrl: params.get('serverUrl') || '',
  }
})
const effectiveSessionId = computed(() => props.sessionId || querySession.value.sessionId)
const effectiveServerUrl = computed(() => (props.serverUrl || querySession.value.serverUrl || window.location.origin).replace(/\/$/, ''))
const isHosted = computed(() => Boolean((props.live || querySession.value.sessionId) && effectiveSessionId.value))
const revealed = computed(() => remotePoll.value?.revealed ?? localRevealed.value)
const counts = computed(() => remotePoll.value?.counts ?? props.options.map(() => 0))
const totalVotes = computed(() => remotePoll.value?.totalVotes ?? counts.value.reduce((sum, count) => sum + count, 0))
const selectedCorrect = computed(
  () => hasAnswer.value && selectedIndex.value !== null && selectedIndex.value === props.correctIndex
)

function endpoint(path: string) {
  return `${effectiveServerUrl.value}${path}`
}

async function postJson(path: string, body: Record<string, unknown>) {
  const response = await fetch(endpoint(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok)
    throw new Error(`Glyde server returned ${response.status}`)

  return response.json()
}

async function registerPoll() {
  if (!isHosted.value)
    return

  try {
    remoteError.value = ''
    const poll = await postJson(`/api/sessions/${effectiveSessionId.value}/polls/${pollId.value}`, {
      options: props.options,
    })
    remotePoll.value = poll
  }
  catch (error) {
    remoteError.value = error instanceof Error ? error.message : 'Live poll unavailable'
  }
}

async function choose(index: number) {
  selectedIndex.value = index
  if (!isHosted.value)
    return

  try {
    remoteError.value = ''
    const poll = await postJson(`/api/sessions/${effectiveSessionId.value}/polls/${pollId.value}/vote`, {
      optionIndex: index,
      participantId: participantId.value,
      options: props.options,
    })
    remotePoll.value = poll
  }
  catch (error) {
    remoteError.value = error instanceof Error ? error.message : 'Vote did not send'
  }
}

async function reveal() {
  if (!isHosted.value) {
    localRevealed.value = true
    return
  }

  try {
    remoteError.value = ''
    const poll = await postJson(`/api/sessions/${effectiveSessionId.value}/polls/${pollId.value}/reveal`, {
      revealed: true,
      options: props.options,
    })
    remotePoll.value = poll
  }
  catch (error) {
    remoteError.value = error instanceof Error ? error.message : 'Reveal did not sync'
  }
}

async function reset() {
  selectedIndex.value = null
  if (!isHosted.value) {
    localRevealed.value = false
    return
  }

  try {
    remoteError.value = ''
    const poll = await postJson(`/api/sessions/${effectiveSessionId.value}/polls/${pollId.value}/reveal`, {
      revealed: false,
      options: props.options,
    })
    remotePoll.value = poll
  }
  catch (error) {
    remoteError.value = error instanceof Error ? error.message : 'Reset did not sync'
  }
}

function connectSocket() {
  if (!isHosted.value || typeof window === 'undefined')
    return

  const wsUrl = new URL(endpoint(`/ws?sessionId=${encodeURIComponent(effectiveSessionId.value)}`))
  wsUrl.protocol = wsUrl.protocol === 'https:' ? 'wss:' : 'ws:'
  socket = new WebSocket(wsUrl)
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data) as { type?: string, session?: SessionState }
    const nextPoll = message.session?.polls?.[pollId.value]
    if (message.type === 'session:update' && nextPoll)
      remotePoll.value = nextPoll
  })
  socket.addEventListener('error', () => {
    remoteError.value = 'Live updates disconnected'
  })
}

onMounted(() => {
  participantId.value = localStorage.getItem('glydeParticipantId') || crypto.randomUUID()
  localStorage.setItem('glydeParticipantId', participantId.value)
  registerPoll()
  connectSocket()
})

onBeforeUnmount(() => {
  socket?.close()
})

watch(() => [effectiveSessionId.value, props.options.join('|')], () => {
  socket?.close()
  socket = null
  remotePoll.value = null
  registerPoll()
  connectSocket()
})
</script>

<template>
  <div class="quick-poll">
    <div class="quick-poll__header">
      <div class="quick-poll__eyebrow">{{ isHosted ? 'live audience check' : 'audience check' }}</div>
      <h3>{{ question }}</h3>
    </div>

    <div class="quick-poll__options">
      <button
        v-for="(option, index) in options"
        :key="option"
        class="quick-poll__option"
        :class="{
          'is-selected': selectedIndex === index,
          'is-correct': revealed && correctIndex === index,
          'is-incorrect': revealed && selectedIndex === index && correctIndex !== index
        }"
        @click="choose(index)"
      >
        <span class="quick-poll__badge">{{ String.fromCharCode(65 + index) }}</span>
        <span class="quick-poll__option-text">{{ option }}</span>
        <span v-if="revealed" class="quick-poll__count">
          {{ counts[index] || 0 }}
          <small>{{ totalVotes ? Math.round(((counts[index] || 0) / totalVotes) * 100) : 0 }}%</small>
        </span>
      </button>
    </div>

    <div class="quick-poll__actions">
      <button class="quick-poll__action quick-poll__action--primary" @click="reveal" :disabled="!isHosted && selectedIndex === null">
        Reveal results
      </button>
      <button class="quick-poll__action" @click="reset">Reset</button>
    </div>

    <div v-if="isHosted" class="quick-poll__live">
      <span>{{ totalVotes }} vote{{ totalVotes === 1 ? '' : 's' }}</span>
      <span v-if="remoteError">{{ remoteError }}</span>
      <span v-else>Session {{ effectiveSessionId }}</span>
    </div>

    <div v-if="revealed" class="quick-poll__feedback" :class="selectedCorrect ? 'is-positive' : 'is-neutral'">
      <strong v-if="hasAnswer">
        {{ selectedCorrect ? 'Exactly.' : `Best answer: ${String.fromCharCode(65 + correctIndex)}.` }}
      </strong>
      <strong v-else>Discussion prompt</strong>
      <p v-if="explanation">{{ explanation }}</p>
    </div>
  </div>
</template>
