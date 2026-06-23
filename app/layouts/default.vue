<template>
  <div class="min-h-screen flex flex-col">
    <AppNav />
    <main class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <slot />
    </main>
    <footer class="border-t border-zinc-200 dark:border-zinc-800 py-6 text-center text-xs text-zinc-500">
      <span>CCA-F Practice · {{ new Date().getFullYear() }} · Built for unlimited exam prep</span>
    </footer>
  </div>
</template>
