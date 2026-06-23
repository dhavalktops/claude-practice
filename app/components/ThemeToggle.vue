<template>
  <button class="btn-ghost" :aria-label="`Theme: ${theme}. Click to cycle.`" :title="`Theme: ${theme} (click to cycle)`" @click="cycleTheme">
    <Icon :name="iconName" class="w-5 h-5" />
  </button>
</template>

<script setup lang="ts">
const { theme, cycleTheme } = useTheme()
const iconName = computed(() => {
  if (theme.value === 'light') return 'lucide:sun'
  if (theme.value === 'dark') return 'lucide:moon'
  return 'lucide:laptop'
})
</script>
