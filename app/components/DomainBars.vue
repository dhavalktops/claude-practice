<template>
  <div class="space-y-3">
    <div v-for="d in DOMAINS" :key="d.id" class="space-y-1">
      <div class="flex items-center justify-between text-sm">
        <div class="flex items-center gap-2">
          <DomainBadge :domain="d.id" short />
          <span class="text-xs text-zinc-500 dark:text-zinc-400">{{ (d.weight * 100).toFixed(0) }}% weight</span>
        </div>
        <div class="text-sm font-mono">
          <span class="font-semibold">{{ stats[d.id]?.correct ?? 0 }}</span>
          <span class="text-zinc-500"> / {{ stats[d.id]?.attempted ?? 0 }}</span>
          <span v-if="stats[d.id]?.attempted" class="ml-2 text-zinc-500">{{ accuracy(d.id) }}%</span>
        </div>
      </div>
      <ProgressBar
        :value="accuracy(d.id)"
        :show-value="false"
        :tone="toneFor(accuracy(d.id))"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DomainId } from '~/types'
import { DOMAINS } from '~/utils/exam-constants'

const props = defineProps<{
  stats: Record<DomainId, { attempted: number; correct: number }>
}>()

const accuracy = (id: DomainId): number => {
  const v = props.stats[id]
  return !v || v.attempted === 0 ? 0 : Math.round((v.correct / v.attempted) * 100)
}

const toneFor = (acc: number): 'success' | 'warning' | 'error' | 'brand' => {
  if (acc >= 80) return 'success'
  if (acc >= 60) return 'brand'
  if (acc >= 40) return 'warning'
  return 'error'
}
</script>
