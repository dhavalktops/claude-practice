<template>
  <div v-if="!q" class="card p-8 text-center">
    <p class="text-zinc-500">No question available.</p>
  </div>
  <div v-else class="space-y-5 sm:space-y-6 animate-fade-in">
    <!-- Top: progress + badges -->
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <div class="flex items-center gap-2 flex-wrap">
        <DomainBadge :domain="q.domain" short />
        <span class="badge bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          <Icon name="lucide:hash" class="w-3 h-3" />
          {{ SCENARIO_SHORT[q.scenario] }}
        </span>
        <span class="badge bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 uppercase">
          {{ q.difficulty }}
        </span>
      </div>
      <button
        class="btn-ghost"
        :title="bookmarked ? 'Remove bookmark (M)' : 'Bookmark this question (M)'"
        @click="toggleBookmark"
      >
        <Icon :name="bookmarked ? 'lucide:bookmark-check' : 'lucide:bookmark'" class="w-5 h-5" :class="bookmarked ? 'text-amber-500' : ''" />
        <span class="hidden sm:inline">{{ bookmarked ? 'Bookmarked' : 'Bookmark' }}</span>
      </button>
    </div>

    <ProgressBar
      :value="((index + 1) / total) * 100"
      :label="`Question ${index + 1} of ${total}`"
      :show-value="false"
    />

    <!-- Question -->
    <div class="card p-5 sm:p-7">
      <h2 class="text-lg sm:text-xl font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
        {{ q.question }}
      </h2>
    </div>

    <!-- Options -->
    <div class="grid gap-3">
      <OptionButton
        v-for="(opt, i) in q.options"
        :key="opt.id"
        :id="opt.id"
        :selected="picked === opt.id"
        :locked="revealed"
        :is-correct="q.correctAnswer === opt.id"
        :revealed="revealed"
        @pick="onPick(opt.id, i)"
      >
        {{ opt.text }}
      </OptionButton>
    </div>

    <!-- Submit / Next -->
    <div v-if="!revealed" class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <p class="text-xs text-zinc-500 dark:text-zinc-400">
        Tip: press <kbd class="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono">1–4</kbd> to pick,
        <kbd class="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono">Enter</kbd> to submit,
        <kbd class="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono">M</kbd> to bookmark.
      </p>
      <button class="btn-primary" :disabled="!picked" @click="submit">
        Submit answer
        <Icon name="lucide:arrow-right" class="w-4 h-4" />
      </button>
    </div>

    <!-- Feedback -->
    <FeedbackPanel
      v-if="revealed"
      :correct="lastAnswerCorrect"
      :correct-answer="q.correctAnswer"
      :explanation="q.explanation"
      :tags="q.tags"
    />

    <!-- Next / Finish -->
    <div v-if="revealed" class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <button class="btn-ghost" @click="$emit('quit')">
        <Icon name="lucide:x" class="w-4 h-4" />
        End session
      </button>
      <button class="btn-primary" @click="advance">
        {{ isLast ? 'Finish session' : 'Next question' }}
        <Icon name="lucide:arrow-right" class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { OptionId, Question } from '~/types'
import { SCENARIO_SHORT } from '~/utils/exam-constants'
import { useSession } from '~/stores/session'
import { useProgress } from '~/stores/progress'

const emit = defineEmits<{ quit: []; finished: [string] }>()

const session = useSession()
const progress = useProgress()

const q = computed<Question | null>(() => session.currentQuestion)
const index = computed(() => session.currentIndex)
const total = computed(() => session.total)
const isLast = computed(() => session.isLast)

// Initialize from persisted session state so a refresh mid-feedback resumes correctly
const existing = session.currentAnswer
const picked = ref<OptionId | null>(existing?.picked ?? null)
const revealed = ref(session.submitted)
const lastAnswerCorrect = ref(existing?.correct ?? false)

const bookmarked = computed(() => (q.value ? progress.isBookmarked(q.value.id) : false))

watch(() => session.currentIndex, () => {
  picked.value = null
  revealed.value = false
  lastAnswerCorrect.value = false
})

const onPick = (id: OptionId, _i: number) => {
  if (revealed.value) return
  picked.value = id
}

const submit = () => {
  if (!picked.value || revealed.value) return
  session.submitAnswer(picked.value)
  const a = session.answers[session.answers.length - 1]
  lastAnswerCorrect.value = a?.correct ?? false
  revealed.value = true
}

const advance = () => {
  if (!revealed.value) return
  if (isLast.value) {
    const res = session.finish()
    if (res) emit('finished', res.id)
  } else {
    session.next()
  }
}

const toggleBookmark = () => {
  if (!q.value) return
  progress.toggleBookmark(q.value.id)
}

const handlePickIdx = (i: number) => {
  if (revealed.value || !q.value) return
  const opt = q.value.options[i]
  if (opt) picked.value = opt.id
}

useKeyboardNav({
  onPick: handlePickIdx,
  onSubmitOrNext: () => {
    if (!revealed.value) submit()
    else advance()
  },
  onBookmark: toggleBookmark,
  onQuit: () => emit('quit'),
})
</script>
