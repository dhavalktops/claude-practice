<template>
  <span class="badge" :class="classes">
    <Icon name="lucide:layers" class="w-3 h-3" />
    {{ short ? DOMAIN_SHORT[domain] : DOMAIN_LABELS[domain] }}
  </span>
</template>

<script setup lang="ts">
import type { DomainId } from '~/types'
import { DOMAIN_COLOR, DOMAIN_LABELS, DOMAIN_SHORT } from '~/utils/exam-constants'

const props = defineProps<{ domain: DomainId; short?: boolean }>()

const colorMap: Record<string, string> = {
  indigo:  'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  violet:  'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
  cyan:    'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
}

const classes = computed(() => colorMap[DOMAIN_COLOR[props.domain]] ?? colorMap.indigo)
</script>
