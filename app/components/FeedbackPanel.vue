<template>
  <div
    class="rounded-2xl border p-5 sm:p-6 animate-slide-up"
    :class="correct
      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
      : 'border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10'"
  >
    <div class="flex items-center gap-3 mb-3">
      <span
        class="h-9 w-9 grid place-items-center rounded-full text-white shrink-0"
        :class="correct ? 'bg-emerald-500' : 'bg-rose-500'"
      >
        <Icon :name="correct ? 'lucide:check' : 'lucide:x'" class="w-5 h-5" />
      </span>
      <div class="flex-1">
        <div class="font-bold text-base sm:text-lg">
          {{ correct ? 'Correct!' : 'Not quite.' }}
        </div>
        <div class="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          Correct answer:
          <span class="font-mono font-bold">{{ correctAnswer }}</span>
        </div>
      </div>
    </div>
    <div class="prose-content text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-200 whitespace-pre-line">
      {{ explanation }}
    </div>
    <div v-if="tags && tags.length" class="mt-4 flex flex-wrap gap-1.5">
      <span v-for="t in tags" :key="t" class="badge bg-zinc-200/70 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 capitalize">
        <Icon name="lucide:tag" class="w-3 h-3" />
        {{ t.replace(/-/g, ' ') }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { OptionId } from '~/types'

defineProps<{
  correct: boolean
  correctAnswer: OptionId
  explanation: string
  tags?: string[]
}>()
</script>
