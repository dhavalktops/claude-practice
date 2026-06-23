import { defineStore } from 'pinia'
import type { AnswerRecord, DomainId, OptionId, Question, ScenarioId, SessionMode } from '~/types'
import { buildSession } from '~/utils/sampling'
import { newId } from '~/utils/id'
import { useQuestionBank } from './questionBank'
import { useProgress } from './progress'

type SessionState = {
  active: boolean
  id: string | null
  mode: SessionMode | null
  drillDomain: DomainId | null
  scenarios: ScenarioId[] | null
  questionIds: string[]
  answers: AnswerRecord[]
  currentIndex: number
  submitted: boolean
  startedAt: string | null
  recentlyServed: string[] // last 30 IDs across sessions
}

export const useSession = defineStore('session', {
  state: (): SessionState => ({
    active: false,
    id: null,
    mode: null,
    drillDomain: null,
    scenarios: null,
    questionIds: [],
    answers: [],
    currentIndex: 0,
    submitted: false,
    startedAt: null,
    recentlyServed: [],
  }),
  getters: {
    total: (s) => s.questionIds.length,
    progressPct: (s) => (s.questionIds.length ? Math.round((s.currentIndex / s.questionIds.length) * 100) : 0),
    correctCount: (s) => s.answers.filter((a) => a.correct).length,
    currentQuestion(state): Question | null {
      const bank = useQuestionBank()
      const id = state.questionIds[state.currentIndex]
      return id ? bank.byId(id) ?? null : null
    },
    currentAnswer(state): AnswerRecord | null {
      const id = state.questionIds[state.currentIndex]
      return state.answers.find((a) => a.qId === id) ?? null
    },
    isLast: (s) => s.currentIndex === s.questionIds.length - 1,
    isFinished: (s) => s.questionIds.length > 0 && s.answers.length === s.questionIds.length,
  },
  actions: {
    start(opts: { count: number; mode: SessionMode; drillDomain?: DomainId; fixedQuestionIds?: string[] }) {
      const bank = useQuestionBank()
      const { questions, scenarios } = buildSession({
        count: opts.count,
        mode: opts.mode,
        drillDomain: opts.drillDomain,
        bank: bank.questions,
        recentlyServed: new Set(this.recentlyServed),
        fixedQuestionIds: opts.fixedQuestionIds,
      })
      if (questions.length === 0) return null
      this.id = newId('s')
      this.mode = opts.mode
      this.drillDomain = opts.drillDomain ?? null
      this.scenarios = scenarios ?? null
      this.questionIds = questions.map((q) => q.id)
      this.answers = []
      this.currentIndex = 0
      this.submitted = false
      this.startedAt = new Date().toISOString()
      this.active = true
      // update recently-served pool (capped at 30)
      const next = [...questions.map((q) => q.id), ...this.recentlyServed]
      this.recentlyServed = Array.from(new Set(next)).slice(0, 30)
      return this.id
    },
    submitAnswer(picked: OptionId | null) {
      if (this.submitted) return
      const bank = useQuestionBank()
      const q = bank.byId(this.questionIds[this.currentIndex])
      if (!q) return
      const correct = picked === q.correctAnswer
      const record: AnswerRecord = { qId: q.id, picked, correct }
      this.answers.push(record)
      this.submitted = true
    },
    next() {
      if (!this.submitted) return
      if (this.currentIndex < this.questionIds.length - 1) {
        this.currentIndex += 1
        this.submitted = false
      }
    },
    finish() {
      if (!this.id || !this.startedAt) return null
      const progress = useProgress()
      const result = progress.commitSession({
        id: this.id,
        startedAt: this.startedAt,
        finishedAt: new Date().toISOString(),
        mode: this.mode!,
        drillDomain: this.drillDomain ?? undefined,
        scenarios: this.scenarios ?? undefined,
        answers: this.answers,
      })
      const finishedId = this.id
      this.reset()
      return { id: finishedId, result }
    },
    reset() {
      this.active = false
      this.id = null
      this.mode = null
      this.drillDomain = null
      this.scenarios = null
      this.questionIds = []
      this.answers = []
      this.currentIndex = 0
      this.submitted = false
      this.startedAt = null
    },
  },
  persist: {
    key: 'cca-f-session-v1',
    pick: [
      'active',
      'id',
      'mode',
      'drillDomain',
      'scenarios',
      'questionIds',
      'answers',
      'currentIndex',
      'submitted',
      'startedAt',
      'recentlyServed',
    ],
  } as any,
})
