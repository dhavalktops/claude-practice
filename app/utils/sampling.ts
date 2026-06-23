import type { DomainId, Question, ScenarioId } from '~/types'
import { DOMAIN_WEIGHTS, SCENARIOS, SCENARIOS_PER_SESSION } from './exam-constants'

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function pickRandom<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n)
}

export function sampleN<T>(arr: T[], n: number, exclude?: Set<string>, keyOf?: (x: T) => string): T[] {
  let pool = arr
  if (exclude && keyOf) {
    const filtered = arr.filter((x) => !exclude.has(keyOf(x)))
    if (filtered.length >= n) pool = filtered
  }
  return shuffle(pool).slice(0, n)
}

/**
 * Largest-remainder rounding so weights × total always sum to total,
 * with no systematic bias toward higher-weight domains.
 */
export function largestRemainder(total: number, weights: Record<string, number>): Record<string, number> {
  const keys = Object.keys(weights)
  const raw = keys.map((k) => ({ k, exact: weights[k] * total }))
  const floors = raw.map((r) => ({ ...r, floor: Math.floor(r.exact), rem: r.exact - Math.floor(r.exact) }))
  let assigned = floors.reduce((s, r) => s + r.floor, 0)
  const remaining = total - assigned
  const sorted = floors.slice().sort((a, b) => b.rem - a.rem)
  const result: Record<string, number> = {}
  for (const f of floors) result[f.k] = f.floor
  for (let i = 0; i < remaining; i++) result[sorted[i].k] += 1
  return result
}

export type BuildSessionInput = {
  count: number
  mode: 'practice' | 'drill' | 'review' | 'bookmarks'
  drillDomain?: DomainId
  bank: Question[]
  recentlyServed?: Set<string>
  fixedQuestionIds?: string[] // for review or bookmark mode
}

export function buildSession(input: BuildSessionInput): { questions: Question[]; scenarios?: ScenarioId[] } {
  const { count, mode, drillDomain, bank, recentlyServed, fixedQuestionIds } = input

  if (mode === 'review' || mode === 'bookmarks') {
    const ids = new Set(fixedQuestionIds ?? [])
    const subset = bank.filter((q) => ids.has(q.id))
    return { questions: shuffle(subset).slice(0, Math.min(count, subset.length)) }
  }

  if (mode === 'drill') {
    const pool = bank.filter((q) => q.domain === drillDomain)
    return {
      questions: sampleN(pool, Math.min(count, pool.length), recentlyServed, (q) => q.id),
    }
  }

  // Practice mode — lock 4-of-6 scenarios + proportional domain weighting
  const lockedScenarios = pickRandom(SCENARIOS.map((s) => s.id), SCENARIOS_PER_SESSION)
  const pool = bank.filter((q) => lockedScenarios.includes(q.scenario))
  const quota = largestRemainder(count, DOMAIN_WEIGHTS)
  const picks: Question[] = []
  const pickedIds = new Set<string>()

  for (const [domain, n] of Object.entries(quota)) {
    const dpool = pool.filter((q) => q.domain === (domain as DomainId) && !pickedIds.has(q.id))
    const chosen = sampleN(dpool, Math.min(n, dpool.length), recentlyServed, (q) => q.id)
    for (const q of chosen) {
      picks.push(q)
      pickedIds.add(q.id)
    }
  }

  // Top up from full pool if any cell was sparse
  let attempts = 0
  while (picks.length < count && attempts < 50) {
    const remaining = pool.filter((q) => !pickedIds.has(q.id))
    if (remaining.length === 0) break
    const next = sampleN(remaining, 1)[0]
    picks.push(next)
    pickedIds.add(next.id)
    attempts++
  }

  return { questions: shuffle(picks), scenarios: lockedScenarios }
}
