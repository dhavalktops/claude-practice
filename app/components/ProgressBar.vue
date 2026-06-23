<template>
  <div class="w-full">
    <div v-if="label" class="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
      <span>{{ label }}</span>
      <span v-if="showValue">{{ Math.round(value) }}%</span>
    </div>
    <div class="h-2 w-full rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
      <div
        class="h-full rounded-full transition-all duration-500"
        :class="barClass"
        :style="{ width: `${Math.min(100, Math.max(0, value))}%` }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  value: number
  label?: string
  showValue?: boolean
  tone?: 'brand' | 'success' | 'warning' | 'error'
}>(), { tone: 'brand', showValue: true })

const barClass = computed(() => ({
  brand:   'bg-gradient-to-r from-brand-500 to-fuchsia-500',
  success: 'bg-gradient-to-r from-emerald-500 to-teal-500',
  warning: 'bg-gradient-to-r from-amber-500 to-orange-500',
  error:   'bg-gradient-to-r from-rose-500 to-red-500',
}[props.tone]))
</script>
