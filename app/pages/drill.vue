<template>
  <div>
    <div v-if="!session.active" class="max-w-2xl mx-auto space-y-6">
      <div class="text-center">
        <Icon name="lucide:crosshair" class="w-12 h-12 mx-auto text-emerald-500 mb-3" />
        <h1 class="text-2xl sm:text-3xl font-extrabold">Domain Drill</h1>
        <p class="text-zinc-500 dark:text-zinc-400 mt-2">
          Pick one domain and grind. Great for shoring up weak spots.
        </p>
      </div>

      <div class="card p-6 space-y-5">
        <div>
          <label class="block text-sm font-semibold mb-3">Domain</label>
          <div class="grid sm:grid-cols-2 gap-2">
            <button
              v-for="d in DOMAINS"
              :key="d.id"
              class="rounded-xl border p-4 text-left transition"
              :class="domain === d.id
                ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/40'
                : 'border-zinc-200 dark:border-zinc-800 hover:border-brand-400'"
              @click="domain = d.id"
            >
              <div class="flex items-center justify-between gap-2 mb-1">
                <DomainBadge :domain="d.id" short />
                <span class="text-xs text-zinc-500 font-mono">{{ bank.countByDomain[d.id] ?? 0 }} Qs</span>
              </div>
              <div class="text-sm font-semibold">{{ d.label }}</div>
              <div class="text-xs text-zinc-500 mt-0.5">Exam weight: {{ (d.weight * 100).toFixed(0) }}%</div>
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-semibold mb-3">Length</label>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="n in SESSION_LENGTHS"
              :key="n"
              class="rounded-xl border py-3 font-bold text-lg transition"
              :class="length === n
                ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300 ring-2 ring-brand-500/40'
                : 'border-zinc-200 dark:border-zinc-800 hover:border-brand-400'"
              @click="length = n"
            >
              {{ n }}
            </button>
          </div>
        </div>

        <button class="btn-primary w-full text-base py-3" :disabled="!domain" @click="start">
          <Icon name="lucide:rocket" class="w-5 h-5" />
          Start drill
        </button>
      </div>
    </div>

    <div v-else class="max-w-3xl mx-auto">
      <QuestionCard @quit="onQuit" @finished="onFinished" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DomainId } from '~/types'
import { DOMAINS, SESSION_LENGTHS } from '~/utils/exam-constants'

const session = useSession()
const bank = useQuestionBank()
const router = useRouter()

const domain = ref<DomainId | null>(null)
const length = ref<number>(20)

const start = () => {
  if (!domain.value) return
  session.start({ count: length.value, mode: 'drill', drillDomain: domain.value })
}

const onQuit = () => {
  if (confirm('End this drill? Progress will be discarded.')) session.reset()
}

const onFinished = (id: string) => router.push(`/results/${id}`)
</script>
