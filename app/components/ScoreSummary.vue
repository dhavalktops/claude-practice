<template>
  <div class="card p-6 sm:p-8">
    <div class="flex flex-col items-center text-center gap-4">
      <div
        class="h-24 w-24 rounded-full grid place-items-center text-white text-3xl font-bold shadow-lg"
        :class="passing ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/30' : 'bg-gradient-to-br from-rose-500 to-orange-500 shadow-rose-500/30'"
      >
        {{ percent }}%
      </div>
      <div>
        <div class="text-lg sm:text-xl font-bold">
          {{ passing ? 'Great work — passing pace!' : 'Keep practicing — you are getting there.' }}
        </div>
        <div class="text-sm text-zinc-500 mt-1">
          {{ correct }} of {{ total }} correct
          · Passing bar: {{ PASSING_SCORE_PERCENT }}%
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PASSING_SCORE_PERCENT } from '~/utils/exam-constants'

const props = defineProps<{
  correct: number
  total: number
}>()

const percent = computed(() => (props.total ? Math.round((props.correct / props.total) * 100) : 0))
const passing = computed(() => percent.value >= PASSING_SCORE_PERCENT)
</script>
