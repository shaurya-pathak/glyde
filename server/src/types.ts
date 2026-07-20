export type PollState = {
  pollId: string
  options: string[]
  counts: number[]
  revealed: boolean
  totalVotes: number
}

export type SessionState = {
  sessionId: string
  joinCode: string
  currentSlide?: number
  polls: Record<string, PollState>
  participantCount: number
  createdAt: string
}
