<template>
  <div>
    <div v-if="!session.active" class="max-w-3xl mx-auto space-y-6">
      <div class="text-center">
        <Icon name="lucide:bookmark" class="w-12 h-12 mx-auto text-rose-500 mb-3" />
        <h1 class="text-2xl sm:text-3xl font-extrabold">Bookmarks</h1>
        <p class="text-zinc-500 dark:text-zinc-400 mt-2">
          Questions you have saved for focused review.
        </p>
      </div>

      <div v-if="bookmarked.length === 0" class="card p-8 text-center">
        <Icon name="lucide:bookmark-plus" class="w-12 h-12 mx-auto text-zinc-400" />
        <p class="mt-3 font-semibold">No bookmarks yet.</p>
        <p class="text-sm text-zinc-500 mt-1">
          During any session, press <kbd class="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">M</kbd>
          or tap the bookmark icon to save tough questions here.
        </p>
      </div>

      <div v-else class="card p-6 space-y-5">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm text-zinc-500">Saved questions</div>
            <div class="text-3xl font-extrabold">{{ bookmarked.length }}</div>
          </div>
          <button class="btn-primary" @click="start">
            <Icon name="lucide:play" class="w-4 h-4" />
            Drill bookmarks
          </button>
        </div>
        <ul class="divide-y divide-zinc-200 dark:divide-zinc-800">
          <li
            v-for="q in bookmarked"
            :key="q.id"
            class="py-3 flex items-start gap-3"
          >
            <DomainBadge :domain="q.domain" short />
            <p class="flex-1 text-sm leading-relaxed">{{ q.question }}</p>
            <button
              class="btn-ghost shrink-0"
              title="Remove bookmark"
              @click="progress.toggleBookmark(q.id)"
            >
              <Icon name="lucide:bookmark-x" class="w-4 h-4 text-rose-500" />
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div v-else class="max-w-3xl mx-auto">
      <QuestionCard @quit="onQuit" @finished="onFinished" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Question } from '~/types'

const session = useSession()
const progress = useProgress()
const bank = useQuestionBank()
const router = useRouter()

const bookmarked = computed<Question[]>(() => {
  return progress.bookmarks
    .map((id) => bank.byId(id))
    .filter((q): q is Question => !!q)
})

const start = () => {
  session.start({
    count: bookmarked.value.length,
    mode: 'bookmarks',
    fixedQuestionIds: bookmarked.value.map((q) => q.id),
  })
}

const onQuit = () => {
  if (confirm('End this session? Progress will be discarded.')) session.reset()
}
const onFinished = (id: string) => router.push(`/results/${id}`)
</script>
