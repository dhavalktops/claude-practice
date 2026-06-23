<template>
  <div v-if="session.active && session.total > 0" class="card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 border-brand-500/40 ring-1 ring-brand-500/20">
    <span class="h-12 w-12 rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 grid place-items-center text-white shrink-0">
      <Icon name="lucide:play" class="w-6 h-6" />
    </span>
    <div class="flex-1 min-w-0">
      <div class="font-semibold">Session in progress</div>
      <div class="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
        {{ modeLabel }} · question {{ session.currentIndex + 1 }} of {{ session.total }} · {{ session.correctCount }} correct so far
      </div>
    </div>
    <div class="flex gap-2 w-full sm:w-auto">
      <NuxtLink :to="resumeRoute" class="btn-primary flex-1 sm:flex-none">
        Resume
        <Icon name="lucide:arrow-right" class="w-4 h-4" />
      </NuxtLink>
      <button class="btn-secondary" @click="discard">Discard</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const session = useSession()
const modeLabel = computed(() => {
  if (session.mode === 'drill') return 'Domain drill'
  if (session.mode === 'review') return 'Review missed'
  if (session.mode === 'bookmarks') return 'Bookmarks'
  return 'Practice'
})
const resumeRoute = computed(() => {
  if (session.mode === 'drill') return '/drill'
  if (session.mode === 'review') return '/review'
  if (session.mode === 'bookmarks') return '/bookmarks'
  return '/practice'
})
const discard = () => session.reset()
</script>
