export type DomainId =
  | 'agent-architecture'
  | 'claude-code-config'
  | 'prompt-engineering'
  | 'tool-mcp-design'
  | 'context-reliability'

export type ScenarioId =
  | 'customer-support'
  | 'code-generation'
  | 'multi-agent-research'
  | 'developer-productivity'
  | 'ci-cd-integration'
  | 'structured-data-extraction'

export type OptionId = 'A' | 'B' | 'C' | 'D'

export type Option = { id: OptionId; text: string }

export type Difficulty = 'easy' | 'medium' | 'hard'

export type Question = {
  id: string
  domain: DomainId
  scenario: ScenarioId
  taskStatement: string
  difficulty: Difficulty
  question: string
  options: [Option, Option, Option, Option]
  correctAnswer: OptionId
  explanation: string
  tags: string[]
}

export type SessionMode = 'practice' | 'drill' | 'review' | 'bookmarks'

export type AnswerRecord = {
  qId: string
  picked: OptionId | null
  correct: boolean
}

export type SessionResult = {
  id: string
  startedAt: string
  finishedAt: string
  mode: SessionMode
  drillDomain?: DomainId
  scenarios?: ScenarioId[]
  answers: AnswerRecord[]
}

export type DomainStats = {
  attempted: number
  correct: number
}

export type ProgressState = {
  schemaVersion: 1
  sessions: SessionResult[]
  bookmarks: string[]
  missedPool: Record<string, { count: number; lastSeenISO: string }>
  domainStats: Record<DomainId, DomainStats>
  trapStats: Record<string, DomainStats>
  streak: { current: number; longest: number; lastPracticeISO: string }
  preferences: { theme: 'light' | 'dark' | 'system' }
}
