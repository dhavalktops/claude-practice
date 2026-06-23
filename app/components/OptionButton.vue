<template>
  <button
    type="button"
    class="w-full text-left rounded-2xl border p-4 sm:p-5 transition-all duration-200 flex gap-4 items-start group"
    :class="stateClass"
    :disabled="locked"
    @click="$emit('pick')"
  >
    <span
      class="shrink-0 h-9 w-9 sm:h-10 sm:w-10 rounded-xl grid place-items-center font-bold text-sm border transition"
      :class="badgeClass"
    >
      {{ id }}
    </span>
    <span class="flex-1 text-sm sm:text-base leading-relaxed pt-1">
      <slot />
    </span>
    <Icon v-if="showCheck" name="lucide:check-circle-2" class="w-6 h-6 text-emerald-500 mt-0.5 shrink-0" />
    <Icon v-if="showCross" name="lucide:x-circle" class="w-6 h-6 text-rose-500 mt-0.5 shrink-0" />
  </button>
</template>

<script setup lang="ts">
import type { OptionId } from '~/types'

const props = defineProps<{
  id: OptionId
  selected: boolean
  locked: boolean
  isCorrect: boolean
  revealed: boolean
}>()
defineEmits<{ pick: [] }>()

const showCheck = computed(() => props.revealed && props.isCorrect)
const showCross = computed(() => props.revealed && props.selected && !props.isCorrect)

const stateClass = computed(() => {
  if (props.revealed) {
    if (props.isCorrect) {
      return 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 ring-2 ring-emerald-500/40'
    }
    if (props.selected) {
      return 'border-rose-500 bg-rose-50 dark:bg-rose-500/10 ring-2 ring-rose-500/40'
    }
    return 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 opacity-60'
  }
  if (props.selected) {
    return 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 ring-2 ring-brand-500/40 shadow-md shadow-brand-600/10'
  }
  return 'border-zinc-200 bg-white hover:border-brand-400 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/50'
})

const badgeClass = computed(() => {
  if (props.revealed && props.isCorrect) return 'bg-emerald-500 text-white border-emerald-500'
  if (props.revealed && props.selected && !props.isCorrect) return 'bg-rose-500 text-white border-rose-500'
  if (props.selected) return 'bg-brand-600 text-white border-brand-600'
  return 'bg-zinc-100 text-zinc-700 border-zinc-200 group-hover:border-brand-400 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700'
})
</script>
