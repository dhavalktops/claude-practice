<template>
  <div>
    <div v-if="!session.active" class="max-w-2xl mx-auto space-y-6">
      <div class="text-center">
        <Icon name="lucide:rotate-ccw" class="w-12 h-12 mx-auto text-amber-500 mb-3" />
        <h1 class="text-2xl sm:text-3xl font-extrabold">Review Missed</h1>
        <p class="text-zinc-500 dark:text-zinc-400 mt-2">
          Drill the questions you have recently got wrong. They retire automatically when you nail them.
        </p>
      </div>

      <div v-if="missed.length === 0" class="card p-8 text-center">
        <Icon name="lucide:party-popper" class="w-12 h-12 mx-auto text-emerald-500" />
        <p class="mt-3 font-semibold">Nothing in your review pool yet.</p>
        <p class="text-sm text-zinc-500 mt-1">
          Complete a Practice or Drill session — any questions you miss will show up here.
        </p>
        <NuxtLink to="/practice" class="btn-primary mt-5">
          Start Practice
          <Icon name="lucide:arrow-right" class="w-4 h-4" />
        </NuxtLink>
      </div>

      <div v-else class="card p-6 space-y-5">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm text-zinc-500">In your review pool</div>
            <div class="text-3xl font-extrabold">{{ missed.length }}</div>
          </div>
          <Icon name="lucide:book-open" class="w-10 h-10 text-amber-500" />
        </div>
        <div>
          <label class="block text-sm font-semibold mb-3">Length</label>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="n in lengths"
              :key="n"
              class="rounded-xl border py-3 font-bold text-lg transition"
              :class="length === n
                ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300 ring-2 ring-brand-500/40'
                : 'border-zinc-200 dark:border-zinc-800 hover:border-brand-400'"
              @click="length = n"
            >
              {{ n }}
            </button>
          </div>
        </div>
        <button class="btn-primary w-full text-base py-3" @click="start">
          <Icon name="lucide:rocket" class="w-5 h-5" />
          Start review session
        </button>
      </div>
    </div>

    <div v-else class="max-w-3xl mx-auto">
      <QuestionCard @quit="onQuit" @finished="onFinished" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { SESSION_LENGTHS } from '~/utils/exam-constants'

const session = useSession()
const progress = useProgress()
const router = useRouter()

const missed = computed(() => progress.recentMissedIds)
const lengths = computed<number[]>(() => {
  const fits = SESSION_LENGTHS.filter((n) => n <= missed.value.length)
  // Always offer "everything in the pool" when it isn't a standard size
  if (!fits.includes(missed.value.length) && missed.value.length > 0) {
    return [...fits, missed.value.length]
  }
  return fits.length ? fits : [missed.value.length]
})
const length = ref<number>(10)
watchEffect(() => {
  if (lengths.value.length && !lengths.value.includes(length.value)) {
    length.value = lengths.value[0]
  }
})

const start = () => {
  const ids = missed.value.slice(0, length.value)
  session.start({ count: ids.length, mode: 'review', fixedQuestionIds: ids })
}

const onQuit = () => {
  if (confirm('End this session? Progress will be discarded.')) session.reset()
}
const onFinished = (id: string) => router.push(`/results/${id}`)
</script>
