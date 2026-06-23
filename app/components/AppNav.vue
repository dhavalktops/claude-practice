<template>
  <header class="sticky top-0 z-30 backdrop-blur bg-white/80 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800">
    <div class="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <span class="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 grid place-items-center text-white shadow-md shadow-brand-600/30">
          <Icon name="lucide:graduation-cap" class="w-5 h-5" />
        </span>
        <span class="font-bold text-base sm:text-lg leading-tight">
          CCA-F <span class="hidden sm:inline text-zinc-500 font-medium">Practice</span>
        </span>
      </NuxtLink>
      <nav class="hidden md:flex items-center gap-1 text-sm">
        <NuxtLink to="/prep" class="btn-ghost">Prep</NuxtLink>
        <NuxtLink to="/practice" class="btn-ghost">Practice</NuxtLink>
        <NuxtLink to="/drill" class="btn-ghost">Drill</NuxtLink>
        <NuxtLink to="/review" class="btn-ghost">Review</NuxtLink>
        <NuxtLink to="/bookmarks" class="btn-ghost">Bookmarks</NuxtLink>
        <NuxtLink to="/stats" class="btn-ghost">Stats</NuxtLink>
      </nav>
      <div class="flex items-center gap-2">
        <ThemeToggle />
        <button class="md:hidden btn-ghost" aria-label="Open menu" @click="open = !open">
          <Icon :name="open ? 'lucide:x' : 'lucide:menu'" class="w-5 h-5" />
        </button>
      </div>
    </div>
    <div v-if="open" class="md:hidden border-t border-zinc-200 dark:border-zinc-800 px-4 py-3 flex flex-col gap-1 bg-white dark:bg-zinc-950">
      <NuxtLink to="/prep" class="btn-ghost justify-start" @click="open = false">Prep</NuxtLink>
      <NuxtLink to="/practice" class="btn-ghost justify-start" @click="open = false">Practice</NuxtLink>
      <NuxtLink to="/drill" class="btn-ghost justify-start" @click="open = false">Drill</NuxtLink>
      <NuxtLink to="/review" class="btn-ghost justify-start" @click="open = false">Review</NuxtLink>
      <NuxtLink to="/bookmarks" class="btn-ghost justify-start" @click="open = false">Bookmarks</NuxtLink>
      <NuxtLink to="/stats" class="btn-ghost justify-start" @click="open = false">Stats</NuxtLink>
    </div>
  </header>
</template>

<script setup lang="ts">
const open = ref(false)
</script>
