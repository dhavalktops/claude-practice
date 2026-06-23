<template>
  <div>
    <!-- Setup screen -->
    <div v-if="!session.active" class="max-w-2xl mx-auto space-y-6">
      <div class="text-center">
        <Icon name="lucide:play-circle" class="w-12 h-12 mx-auto text-brand-500 mb-3" />
        <h1 class="text-2xl sm:text-3xl font-extrabold">Practice Mode</h1>
        <p class="text-zinc-500 dark:text-zinc-400 mt-2">
          Each session locks 4-of-6 scenarios and samples questions proportional to the real exam weights
          (27 / 20 / 20 / 18 / 15).
        </p>
      </div>

      <div class="card p-6 space-y-5">
        <div>
          <label class="block text-sm font-semibold mb-3">Session length</label>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="n in SESSION_LENGTHS"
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
          <p class="text-xs text-zinc-500 mt-2">
            Real exam: 60 questions in 120 minutes.
            {{ length }} questions ≈ {{ Math.round(length * 2) }} min at exam pace.
          </p>
        </div>

        <div class="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          <Icon name="lucide:info" class="w-3.5 h-3.5 inline -mt-0.5" />
          Bank: <strong>{{ bank.total }}</strong> questions across 5 domains and 6 scenarios.
        </div>

        <button class="btn-primary w-full text-base py-3" @click="start">
          <Icon name="lucide:rocket" class="w-5 h-5" />
          Start practice
        </button>
      </div>
    </div>

    <!-- Active session -->
    <div v-else class="max-w-3xl mx-auto">
      <QuestionCard @quit="onQuit" @finished="onFinished" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { SESSION_LENGTHS } from '~/utils/exam-constants'

const session = useSession()
const bank = useQuestionBank()
const router = useRouter()

const length = ref<number>(20)

const start = () => {
  session.start({ count: length.value, mode: 'practice' })
}

const onQuit = () => {
  if (confirm('End this session? Your progress so far will be discarded.')) {
    session.reset()
  }
}

const onFinished = (id: string) => {
  router.push(`/results/${id}`)
}
</script>
