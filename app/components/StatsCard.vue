<template>
  <div class="card p-4 sm:p-5">
    <div class="flex items-center gap-3">
      <span class="h-10 w-10 rounded-xl grid place-items-center" :class="iconBg">
        <Icon :name="icon" class="w-5 h-5 text-white" />
      </span>
      <div class="flex-1 min-w-0">
        <div class="text-xs text-zinc-500 dark:text-zinc-400">{{ label }}</div>
        <div class="text-xl sm:text-2xl font-bold leading-tight truncate">{{ value }}</div>
        <div v-if="sub" class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{{ sub }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  label: string
  value: string | number
  sub?: string
  icon: string
  tone?: 'brand' | 'success' | 'warning' | 'error' | 'neutral'
}>(), { tone: 'brand' })

const iconBg = computed(() => ({
  brand:   'bg-gradient-to-br from-brand-500 to-fuchsia-500',
  success: 'bg-gradient-to-br from-emerald-500 to-teal-500',
  warning: 'bg-gradient-to-br from-amber-500 to-orange-500',
  error:   'bg-gradient-to-br from-rose-500 to-red-500',
  neutral: 'bg-zinc-500',
}[props.tone]))
</script>
