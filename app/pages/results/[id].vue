<template>
  <div v-if="!result" class="text-center py-20">
    <Icon name="lucide:file-question" class="w-12 h-12 mx-auto text-zinc-400" />
    <p class="mt-3 text-zinc-500">Session not found.</p>
    <NuxtLink to="/" class="btn-primary mt-4">Back to home</NuxtLink>
  </div>
  <div v-else class="space-y-6">
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <div>
        <NuxtLink to="/" class="btn-ghost -ml-3">
          <Icon name="lucide:arrow-left" class="w-4 h-4" />
          Home
        </NuxtLink>
        <h1 class="text-2xl sm:text-3xl font-extrabold mt-1">Session results</h1>
        <p class="text-sm text-zinc-500">
          {{ modeLabel }} · {{ new Date(result.finishedAt).toLocaleString() }}
        </p>
      </div>
      <div class="flex gap-2">
        <button v-if="missedIds.length" class="btn-secondary" @click="retryMissed">
          <Icon name="lucide:rotate-ccw" class="w-4 h-4" />
          Retry missed ({{ missedIds.length }})
        </button>
        <NuxtLink to="/practice" class="btn-primary">
          <Icon name="lucide:play" class="w-4 h-4" />
          New session
        </NuxtLink>
      </div>
    </div>

    <ScoreSummary :correct="correctCount" :total="result.answers.length" />

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="card p-5 sm:p-6">
        <h2 class="font-bold mb-4">By domain</h2>
        <DomainBars :stats="byDomain" />
      </div>
      <div class="card p-5 sm:p-6">
        <h2 class="font-bold mb-3">Session info</h2>
        <dl class="text-sm space-y-2">
          <div class="flex justify-between"><dt class="text-zinc-500">Mode</dt><dd class="font-semibold">{{ modeLabel }}</dd></div>
          <div class="flex justify-between"><dt class="text-zinc-500">Questions</dt><dd class="font-semibold">{{ result.answers.length }}</dd></div>
          <div class="flex justify-between"><dt class="text-zinc-500">Correct</dt><dd class="font-semibold text-emerald-500">{{ correctCount }}</dd></div>
          <div class="flex justify-between"><dt class="text-zinc-500">Incorrect</dt><dd class="font-semibold text-rose-500">{{ result.answers.length - correctCount }}</dd></div>
          <div v-if="result.scenarios" class="flex justify-between items-start gap-3">
            <dt class="text-zinc-500 shrink-0">Scenarios</dt>
            <dd class="text-right">
              <span v-for="s in result.scenarios" :key="s" class="badge bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ml-1 mb-1">
                {{ SCENARIO_SHORT[s] }}
              </span>
            </dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-zinc-500">Duration</dt>
            <dd class="font-semibold">{{ duration }}</dd>
          </div>
        </dl>
      </div>
    </div>

    <section>
      <h2 class="text-xl font-bold mb-3">All questions</h2>
      <div class="space-y-3">
        <details
          v-for="(a, i) in result.answers"
          :key="a.qId"
          class="card group p-4 sm:p-5"
          :open="!a.correct"
        >
          <summary class="flex items-start gap-4 cursor-pointer list-none">
            <span
              class="h-8 w-8 rounded-lg grid place-items-center font-mono font-bold text-sm shrink-0"
              :class="a.correct
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'"
            >
              {{ i + 1 }}
            </span>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <DomainBadge v-if="qFor(a.qId)" :domain="qFor(a.qId)!.domain" short />
                <span v-if="qFor(a.qId)" class="badge bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {{ SCENARIO_SHORT[qFor(a.qId)!.scenario] }}
                </span>
                <span
                  class="badge"
                  :class="a.correct
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'"
                >
                  <Icon :name="a.correct ? 'lucide:check' : 'lucide:x'" class="w-3 h-3" />
                  {{ a.correct ? 'Correct' : 'Wrong' }} ·
                  picked {{ a.picked ?? '—' }} · correct {{ qFor(a.qId)?.correctAnswer }}
                </span>
              </div>
              <p class="text-sm font-medium leading-relaxed">{{ qFor(a.qId)?.question }}</p>
            </div>
            <Icon name="lucide:chevron-down" class="w-5 h-5 text-zinc-400 transition-transform group-open:rotate-180 shrink-0" />
          </summary>
          <div class="mt-4 ml-12 space-y-2 text-sm">
            <div v-for="opt in qFor(a.qId)?.options ?? []" :key="opt.id"
              class="rounded-lg border p-3"
              :class="optionClass(a, opt.id)"
            >
              <span class="font-mono font-bold mr-2">{{ opt.id }}.</span>{{ opt.text }}
            </div>
            <div class="rounded-lg bg-zinc-100 dark:bg-zinc-800/60 p-3 text-zinc-700 dark:text-zinc-200">
              <div class="font-semibold mb-1 flex items-center gap-1">
                <Icon name="lucide:lightbulb" class="w-4 h-4 text-amber-500" /> Explanation
              </div>
              <p class="whitespace-pre-line">{{ qFor(a.qId)?.explanation }}</p>
            </div>
          </div>
        </details>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { AnswerRecord, DomainId, OptionId, Question, SessionResult } from '~/types'
import { DOMAINS, SCENARIO_SHORT } from '~/utils/exam-constants'

const route = useRoute()
const router = useRouter()
const progress = useProgress()
const session = useSession()
const bank = useQuestionBank()

const id = computed(() => String(route.params.id))
const result = computed<SessionResult | undefined>(() =>
  progress.sessions.find((s) => s.id === id.value),
)

const qFor = (qId: string): Question | undefined => bank.byId(qId)

const correctCount = computed(() => result.value?.answers.filter((a) => a.correct).length ?? 0)

const modeLabel = computed(() => {
  const m = result.value?.mode
  if (m === 'drill') return 'Domain drill'
  if (m === 'review') return 'Review missed'
  if (m === 'bookmarks') return 'Bookmarks'
  return 'Practice'
})

const duration = computed(() => {
  if (!result.value) return '—'
  const ms = new Date(result.value.finishedAt).getTime() - new Date(result.value.startedAt).getTime()
  const mins = Math.max(0, Math.round(ms / 60000))
  return `${mins} min`
})

const byDomain = computed(() => {
  const out = Object.fromEntries(DOMAINS.map((d) => [d.id, { attempted: 0, correct: 0 }])) as Record<DomainId, { attempted: number; correct: number }>
  if (!result.value) return out
  for (const a of result.value.answers) {
    const q = qFor(a.qId)
    if (!q) continue
    out[q.domain].attempted += 1
    if (a.correct) out[q.domain].correct += 1
  }
  return out
})

const missedIds = computed(() => result.value?.answers.filter((a) => !a.correct).map((a) => a.qId) ?? [])

const optionClass = (a: AnswerRecord, optId: OptionId) => {
  const q = qFor(a.qId)
  if (!q) return ''
  if (optId === q.correctAnswer) return 'border-emerald-400 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
  if (optId === a.picked) return 'border-rose-400 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10'
  return 'border-zinc-200 dark:border-zinc-800'
}

const retryMissed = () => {
  session.start({ count: missedIds.value.length, mode: 'review', fixedQuestionIds: missedIds.value })
  router.push('/review')
}
</script>
