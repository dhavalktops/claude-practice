import { defineStore } from 'pinia'
import type { DomainId, ProgressState, SessionResult } from '~/types'
import { DOMAINS } from '~/utils/exam-constants'
import { todayKey } from '~/utils/id'
import { useQuestionBank } from './questionBank'

const emptyDomainStats = () =>
  Object.fromEntries(DOMAINS.map((d) => [d.id, { attempted: 0, correct: 0 }])) as ProgressState['domainStats']

export const useProgress = defineStore('progress', {
  state: (): ProgressState => ({
    schemaVersion: 1,
    sessions: [],
    bookmarks: [],
    missedPool: {},
    domainStats: emptyDomainStats(),
    trapStats: {},
    streak: { current: 0, longest: 0, lastPracticeISO: '' },
    preferences: { theme: 'dark' },
  }),
  getters: {
    totalAttempted: (s) =>
      Object.values(s.domainStats).reduce((sum, d) => sum + d.attempted, 0),
    totalCorrect: (s) =>
      Object.values(s.domainStats).reduce((sum, d) => sum + d.correct, 0),
    overallAccuracy(state): number {
      const total = Object.values(state.domainStats).reduce((s, d) => s + d.attempted, 0)
      const correct = Object.values(state.domainStats).reduce((s, d) => s + d.correct, 0)
      return total === 0 ? 0 : Math.round((correct / total) * 100)
    },
    sessionsCount: (s) => s.sessions.length,
    isBookmarked: (s) => (id: string) => s.bookmarks.includes(id),
    recentMissedIds: (s) => {
      return Object.entries(s.missedPool)
        .sort((a, b) => new Date(b[1].lastSeenISO).getTime() - new Date(a[1].lastSeenISO).getTime())
        .slice(0, 60)
        .map(([id]) => id)
    },
    domainAccuracy: (s) => (d: DomainId) => {
      const v = s.domainStats[d]
      return v.attempted === 0 ? 0 : Math.round((v.correct / v.attempted) * 100)
    },
    lastSessions: (s) => (n: number) => s.sessions.slice(-n),
  },
  actions: {
    toggleBookmark(qId: string) {
      const i = this.bookmarks.indexOf(qId)
      if (i >= 0) this.bookmarks.splice(i, 1)
      else this.bookmarks.push(qId)
    },
    commitSession(result: SessionResult): SessionResult {
      this.sessions.push(result)
      if (this.sessions.length > 100) {
        this.sessions = this.sessions.slice(-100)
      }
      const bank = useQuestionBank()
      const nowISO = new Date().toISOString()
      for (const a of result.answers) {
        const q = bank.byId(a.qId)
        if (!q) continue
        const ds = this.domainStats[q.domain]
        ds.attempted += 1
        if (a.correct) ds.correct += 1
        for (const tag of q.tags) {
          if (!this.trapStats[tag]) this.trapStats[tag] = { attempted: 0, correct: 0 }
          this.trapStats[tag].attempted += 1
          if (a.correct) this.trapStats[tag].correct += 1
        }
        if (!a.correct) {
          const m = this.missedPool[a.qId] ?? { count: 0, lastSeenISO: nowISO }
          m.count += 1
          m.lastSeenISO = nowISO
          this.missedPool[a.qId] = m
        } else if (this.missedPool[a.qId]) {
          // Gradually retire missed questions on successful retry
          const m = this.missedPool[a.qId]
          if (m.count > 1) {
            m.count -= 1
            this.missedPool[a.qId] = m
          } else {
            delete this.missedPool[a.qId]
          }
        }
      }
      this.updateStreak()
      return result
    },
    updateStreak() {
      const today = todayKey()
      const last = this.streak.lastPracticeISO ? this.streak.lastPracticeISO.slice(0, 10) : ''
      if (last === today) return
      const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10)
      if (last === yesterday) {
        this.streak.current += 1
      } else {
        this.streak.current = 1
      }
      if (this.streak.current > this.streak.longest) this.streak.longest = this.streak.current
      this.streak.lastPracticeISO = new Date().toISOString()
    },
    resetAll() {
      // Bookmarks and preferences intentionally survive a reset
      this.sessions = []
      this.missedPool = {}
      this.domainStats = emptyDomainStats()
      this.trapStats = {}
      this.streak = { current: 0, longest: 0, lastPracticeISO: '' }
    },
  },
  persist: {
    key: 'cca-f-progress-v1',
    pick: [
      'schemaVersion',
      'sessions',
      'bookmarks',
      'missedPool',
      'domainStats',
      'trapStats',
      'streak',
      'preferences',
    ],
  } as any,
})
