<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold">Your stats</h1>
      <p class="text-sm text-zinc-500 dark:text-zinc-400">
        Lifetime performance across all your sessions. Diagnose weak spots, then drill them.
      </p>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatsCard label="Lifetime accuracy" :value="`${progress.overallAccuracy}%`" :sub="`${progress.totalCorrect} / ${progress.totalAttempted}`" icon="lucide:target" tone="success" />
      <StatsCard label="Sessions" :value="progress.sessionsCount" icon="lucide:check-square" tone="brand" />
      <StatsCard label="Daily streak" :value="progress.streak.current" :sub="`Longest: ${progress.streak.longest}`" icon="lucide:flame" tone="warning" />
      <StatsCard label="Bookmarks" :value="progress.bookmarks.length" icon="lucide:bookmark" tone="neutral" />
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="card p-5 sm:p-6">
        <h2 class="font-bold mb-4">By domain</h2>
        <DomainBars :stats="progress.domainStats" />
      </div>

      <div class="card p-5 sm:p-6">
        <h2 class="font-bold mb-4">Trend — last 10 sessions</h2>
        <div v-if="trend.length === 0" class="text-sm text-zinc-500 py-8 text-center">
          Run a session to see your trend.
        </div>
        <div v-else class="flex items-end gap-2 h-44">
          <div
            v-for="(p, i) in trend"
            :key="i"
            class="flex-1 flex flex-col items-center gap-1.5 group"
          >
            <span class="text-[10px] font-mono text-zinc-500 group-hover:font-bold">{{ p.pct }}%</span>
            <div
              class="w-full rounded-t-md transition-all"
              :class="p.pct >= PASSING_SCORE_PERCENT
                ? 'bg-gradient-to-t from-emerald-500 to-teal-400'
                : 'bg-gradient-to-t from-rose-500 to-orange-400'"
              :style="{ height: `${Math.max(4, p.pct * 1.4)}px` }"
              :title="`${p.pct}% on ${new Date(p.date).toLocaleDateString()}`"
            />
          </div>
        </div>
        <div class="text-xs text-zinc-500 mt-2 text-center">
          Passing bar: {{ PASSING_SCORE_PERCENT }}%
        </div>
      </div>
    </div>

    <div class="card p-5 sm:p-6">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold">Trap-tag breakdown</h2>
        <span class="text-xs text-zinc-500">Where do you stumble most?</span>
      </div>
      <div v-if="topTraps.length === 0" class="text-sm text-zinc-500 py-6 text-center">
        Complete sessions to see your trap analysis.
      </div>
      <div v-else class="grid sm:grid-cols-2 gap-2">
        <div
          v-for="t in topTraps"
          :key="t.tag"
          class="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 flex items-center justify-between"
        >
          <div class="min-w-0">
            <div class="text-sm font-semibold capitalize truncate">{{ t.tag.replace(/-/g, ' ') }}</div>
            <div class="text-xs text-zinc-500">{{ t.correct }} / {{ t.attempted }} correct</div>
          </div>
          <span
            class="badge shrink-0"
            :class="t.acc >= 80
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : t.acc >= 50
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'"
          >
            {{ t.acc }}%
          </span>
        </div>
      </div>
    </div>

    <div class="card p-5 sm:p-6">
      <div class="flex items-center justify-between mb-3 gap-3">
        <h2 class="font-bold">Recent sessions</h2>
        <button v-if="progress.sessions.length" class="btn-ghost text-rose-500" @click="resetAll">
          <Icon name="lucide:trash-2" class="w-4 h-4" /> Reset all data
        </button>
      </div>
      <div v-if="progress.sessions.length === 0" class="text-sm text-zinc-500 py-6 text-center">
        No sessions yet.
      </div>
      <ul v-else class="divide-y divide-zinc-200 dark:divide-zinc-800">
        <li v-for="s in recentSessions" :key="s.id" class="py-3 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-sm font-semibold">
              {{ modeOf(s.mode) }} · {{ s.answers.length }} Qs
            </div>
            <div class="text-xs text-zinc-500">{{ new Date(s.finishedAt).toLocaleString() }}</div>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span
              class="text-lg font-bold font-mono"
              :class="pct(s) >= PASSING_SCORE_PERCENT ? 'text-emerald-500' : 'text-rose-500'"
            >
              {{ pct(s) }}%
            </span>
            <NuxtLink :to="`/results/${s.id}`" class="btn-ghost">
              <Icon name="lucide:arrow-right" class="w-4 h-4" />
            </NuxtLink>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SessionMode, SessionResult } from '~/types'
import { PASSING_SCORE_PERCENT } from '~/utils/exam-constants'

const progress = useProgress()

const recentSessions = computed(() => progress.sessions.slice().reverse().slice(0, 15))

const pct = (s: SessionResult) => {
  if (!s.answers.length) return 0
  return Math.round((s.answers.filter((a) => a.correct).length / s.answers.length) * 100)
}

const trend = computed(() =>
  progress.lastSessions(10).map((s) => ({ pct: pct(s), date: s.finishedAt })),
)

const topTraps = computed(() =>
  Object.entries(progress.trapStats)
    .map(([tag, v]) => ({
      tag,
      attempted: v.attempted,
      correct: v.correct,
      acc: v.attempted === 0 ? 0 : Math.round((v.correct / v.attempted) * 100),
    }))
    .filter((t) => t.attempted >= 2)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, 8),
)

const modeOf = (m: SessionMode) =>
  ({ practice: 'Practice', drill: 'Drill', review: 'Review', bookmarks: 'Bookmarks' }[m])

const resetAll = () => {
  if (confirm('Reset ALL stats, missed pool, streak, and history? Bookmarks and preferences are kept. This cannot be undone.')) {
    progress.resetAll()
  }
}
</script>
