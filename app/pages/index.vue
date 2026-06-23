<template>
  <div class="space-y-8 sm:space-y-10">
    <!-- Hero -->
    <section class="text-center sm:text-left">
      <div class="inline-flex items-center gap-2 badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 mb-3">
        <Icon name="lucide:sparkles" class="w-3.5 h-3.5" />
        Unlimited practice · No backend · Local only
      </div>
      <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
        Master the
        <span class="bg-gradient-to-r from-brand-500 to-fuchsia-500 bg-clip-text text-transparent">CCA-F</span>
        exam.
      </h1>
      <p class="mt-3 text-zinc-600 dark:text-zinc-400 text-base sm:text-lg max-w-2xl">
        Claude Certified Architect – Foundations. {{ bank.total }} curated questions, mirrors the real exam structure
        (60 Q · 120 min · 720/1000 pass · 4-of-6 scenarios), proportionally weighted across all five domains.
      </p>
    </section>

    <!-- Prep docs banner -->
    <NuxtLink
      to="/prep"
      class="card p-5 sm:p-6 flex items-center gap-4 hover:border-brand-400 hover:shadow-md transition group"
    >
      <span class="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 grid place-items-center text-white">
        <Icon name="lucide:book-open" class="w-6 h-6" />
      </span>
      <div class="min-w-0">
        <h3 class="font-bold text-base">Study Guides — read before you drill</h3>
        <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Complete teaching guide + 15-minute cram sheet, with the 14 Golden Principles and every domain decoded.
        </p>
      </div>
      <span class="ml-auto hidden sm:inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 text-sm font-semibold group-hover:gap-2 transition-all">
        Open <Icon name="lucide:arrow-right" class="w-4 h-4" />
      </span>
    </NuxtLink>

    <!-- Resume -->
    <SessionResume />

    <!-- Stats summary -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatsCard
        label="Lifetime accuracy"
        :value="`${progress.overallAccuracy}%`"
        :sub="`${progress.totalCorrect} / ${progress.totalAttempted}`"
        icon="lucide:target"
        tone="success"
      />
      <StatsCard
        label="Sessions completed"
        :value="progress.sessionsCount"
        icon="lucide:check-square"
        tone="brand"
      />
      <StatsCard
        label="Daily streak"
        :value="progress.streak.current"
        :sub="`Longest: ${progress.streak.longest}`"
        icon="lucide:flame"
        tone="warning"
      />
      <StatsCard
        label="Bookmarked"
        :value="progress.bookmarks.length"
        icon="lucide:bookmark"
        tone="neutral"
      />
    </section>

    <!-- Mode picker -->
    <section>
      <h2 class="text-xl font-bold mb-4">Choose your mode</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <NuxtLink to="/practice" class="card p-6 hover:border-brand-400 hover:shadow-md transition group">
          <span class="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 grid place-items-center text-white mb-3">
            <Icon name="lucide:play-circle" class="w-6 h-6" />
          </span>
          <h3 class="font-bold text-base">Practice Mode</h3>
          <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Mirrors the real exam: 4-of-6 scenarios, weighted picks across domains. Instant feedback.
          </p>
          <span class="mt-3 inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 text-sm font-semibold group-hover:gap-2 transition-all">
            Start <Icon name="lucide:arrow-right" class="w-4 h-4" />
          </span>
        </NuxtLink>

        <NuxtLink to="/drill" class="card p-6 hover:border-brand-400 hover:shadow-md transition group">
          <span class="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 grid place-items-center text-white mb-3">
            <Icon name="lucide:crosshair" class="w-6 h-6" />
          </span>
          <h3 class="font-bold text-base">Domain Drill</h3>
          <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Focus on one weak domain at a time. Build mastery before mixing it back into Practice.
          </p>
          <span class="mt-3 inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-sm font-semibold group-hover:gap-2 transition-all">
            Pick a domain <Icon name="lucide:arrow-right" class="w-4 h-4" />
          </span>
        </NuxtLink>

        <NuxtLink to="/review" class="card p-6 hover:border-brand-400 hover:shadow-md transition group">
          <span class="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 grid place-items-center text-white mb-3">
            <Icon name="lucide:rotate-ccw" class="w-6 h-6" />
          </span>
          <h3 class="font-bold text-base">Review Mistakes</h3>
          <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Replay your recently-missed questions. Auto-curated and spaced.
          </p>
          <div class="mt-3 text-xs text-zinc-500">
            {{ Object.keys(progress.missedPool).length }} in pool
          </div>
        </NuxtLink>

        <NuxtLink to="/bookmarks" class="card p-6 hover:border-brand-400 hover:shadow-md transition group">
          <span class="h-11 w-11 rounded-xl bg-gradient-to-br from-rose-500 to-fuchsia-500 grid place-items-center text-white mb-3">
            <Icon name="lucide:bookmark" class="w-6 h-6" />
          </span>
          <h3 class="font-bold text-base">Bookmarks</h3>
          <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Tough questions you marked. Drill them on demand.
          </p>
          <div class="mt-3 text-xs text-zinc-500">
            {{ progress.bookmarks.length }} saved
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Domain coverage -->
    <section>
      <div class="flex items-end justify-between mb-4 gap-4">
        <div>
          <h2 class="text-xl font-bold">Your domain accuracy</h2>
          <p class="text-sm text-zinc-500 dark:text-zinc-400">
            Spot weak domains and drill them. Numbers reflect lifetime answers.
          </p>
        </div>
        <NuxtLink to="/stats" class="btn-secondary hidden sm:inline-flex">
          Full stats <Icon name="lucide:arrow-right" class="w-4 h-4" />
        </NuxtLink>
      </div>
      <div class="card p-5 sm:p-6">
        <DomainBars :stats="progress.domainStats" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const bank = useQuestionBank()
const progress = useProgress()
</script>
