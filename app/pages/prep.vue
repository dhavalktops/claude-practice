<template>
  <div class="space-y-6">
    <!-- Header -->
    <section class="text-center sm:text-left">
      <div class="inline-flex items-center gap-2 badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 mb-3">
        <Icon name="lucide:book-open" class="w-3.5 h-3.5" />
        Preparation docs · Read before you drill
      </div>
      <h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight">
        Study
        <span class="bg-gradient-to-r from-brand-500 to-fuchsia-500 bg-clip-text text-transparent">Guides</span>
      </h1>
      <p class="mt-2 text-zinc-600 dark:text-zinc-400 text-sm sm:text-base max-w-2xl">
        The full teaching guide and the 15-minute cram sheet, in one place. Switch tabs, jump via the
        table of contents, or download the source Markdown.
      </p>
    </section>

    <!-- Tabs + actions -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full sm:w-auto">
        <button
          v-for="d in docs"
          :key="d.id"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-3 sm:px-4 py-2 text-sm font-semibold transition"
          :class="active === d.id
            ? 'bg-white dark:bg-zinc-800 text-brand-700 dark:text-brand-300 shadow-sm'
            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'"
          @click="setActive(d.id)"
        >
          <Icon :name="d.icon" class="w-4 h-4" />
          <span>{{ d.tab }}</span>
        </button>
      </div>
      <a :href="current.download" :download="current.file" class="btn-secondary w-full sm:w-auto">
        <Icon name="lucide:download" class="w-4 h-4" />
        Download .md
      </a>
    </div>

    <!-- Reading progress -->
    <div class="h-1 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
      <div class="h-full bg-gradient-to-r from-brand-500 to-fuchsia-500 transition-[width] duration-150" :style="{ width: progress + '%' }" />
    </div>

    <div class="grid lg:grid-cols-[260px_1fr] gap-6 items-start">
      <!-- TOC -->
      <aside class="hidden lg:block sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 px-2">On this page</p>
        <nav class="space-y-0.5 text-sm">
          <a
            v-for="h in toc"
            :key="h.id"
            :href="`#${h.id}`"
            class="block rounded-lg px-2 py-1.5 transition truncate"
            :class="[
              h.level === 3 ? 'pl-5 text-zinc-500' : 'text-zinc-600 dark:text-zinc-400',
              activeHeading === h.id
                ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 font-medium'
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/60',
            ]"
            @click.prevent="scrollTo(h.id)"
          >{{ h.text }}</a>
        </nav>
      </aside>

      <!-- Rendered document -->
      <article
        ref="articleEl"
        class="card p-5 sm:p-8 min-w-0 doc-prose"
        v-html="current.html"
      />
    </div>

    <!-- Back to top -->
    <button
      v-show="progress > 8"
      class="fixed bottom-6 right-6 z-40 h-11 w-11 grid place-items-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 hover:bg-brand-500 transition"
      aria-label="Back to top"
      @click="scrollTop"
    >
      <Icon name="lucide:arrow-up" class="w-5 h-5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { marked } from 'marked'
import completeRaw from '~/assets/docs/complete-study-guide.md?raw'
import quickRaw from '~/assets/docs/quick-recall.md?raw'

useHead({ title: 'Study Guides — CCA-F Practice' })

marked.setOptions({ gfm: true, breaks: false })

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60)
}

interface DocDef {
  id: string
  tab: string
  icon: string
  file: string
  download: string
  html: string
}

const docs = ref<DocDef[]>([
  {
    id: 'complete',
    tab: 'Complete Guide',
    icon: 'lucide:graduation-cap',
    file: 'CCA-F-Complete-Study-Guide.md',
    download: '/docs/CCA-F-Complete-Study-Guide.md',
    html: marked.parse(completeRaw) as string,
  },
  {
    id: 'quick',
    tab: 'Quick Recall (15 min)',
    icon: 'lucide:zap',
    file: 'CCA-F-Quick-Recall.md',
    download: '/docs/CCA-F-Quick-Recall.md',
    html: marked.parse(quickRaw) as string,
  },
])

const active = ref<string>('complete')
const current = computed(() => docs.value.find(d => d.id === active.value)!)

const articleEl = ref<HTMLElement | null>(null)
interface Heading { id: string; text: string; level: number }
const toc = ref<Heading[]>([])
const activeHeading = ref<string>('')
const progress = ref(0)

function buildToc() {
  const root = articleEl.value
  if (!root) return
  const seen = new Set<string>()
  const headings = Array.from(root.querySelectorAll('h2, h3')) as HTMLElement[]
  toc.value = headings.map((el) => {
    const level = el.tagName === 'H3' ? 3 : 2
    let id = slugify(el.textContent || '')
    while (!id || seen.has(id)) id = id ? `${id}-${seen.size}` : `s-${seen.size}`
    seen.add(id)
    el.id = id
    return { id, text: el.textContent || '', level }
  })
}

function setActive(id: string) {
  if (active.value === id) return
  active.value = id
  activeHeading.value = ''
  scrollTop()
  nextTick(buildToc)
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onScroll() {
  const doc = document.documentElement
  const max = doc.scrollHeight - doc.clientHeight
  progress.value = max > 0 ? Math.min(100, Math.round((doc.scrollTop / max) * 100)) : 0

  // active heading = last one above the fold
  const offset = 120
  let current = ''
  for (const h of toc.value) {
    const el = document.getElementById(h.id)
    if (el && el.getBoundingClientRect().top <= offset) current = h.id
    else break
  }
  if (current) activeHeading.value = current
}

onMounted(() => {
  buildToc()
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
/* Scoped prose styling tuned to the app's zinc/brand palette (no typography plugin needed) */
.doc-prose :deep(h1) {
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.2;
  margin: 0 0 1rem;
  letter-spacing: -0.02em;
}
.doc-prose :deep(h2) {
  font-size: 1.3rem;
  font-weight: 700;
  margin: 2.25rem 0 0.85rem;
  padding-top: 0.5rem;
  scroll-margin-top: 5rem;
  border-top: 1px solid rgb(228 228 231);
}
:global(.dark) .doc-prose :deep(h2) { border-top-color: rgb(39 39 42); }
.doc-prose :deep(h2:first-child) { border-top: 0; margin-top: 0; padding-top: 0; }
.doc-prose :deep(h3) {
  font-size: 1.08rem;
  font-weight: 700;
  margin: 1.6rem 0 0.6rem;
  scroll-margin-top: 5rem;
  color: rgb(63 63 70);
}
:global(.dark) .doc-prose :deep(h3) { color: rgb(212 212 216); }
.doc-prose :deep(h4) { font-size: 1rem; font-weight: 600; margin: 1.2rem 0 0.5rem; }
.doc-prose :deep(p) { margin: 0.75rem 0; line-height: 1.7; color: rgb(63 63 70); }
:global(.dark) .doc-prose :deep(p) { color: rgb(212 212 216); }
.doc-prose :deep(ul),
.doc-prose :deep(ol) { margin: 0.75rem 0; padding-left: 1.4rem; line-height: 1.7; }
.doc-prose :deep(ul) { list-style: disc; }
.doc-prose :deep(ol) { list-style: decimal; }
.doc-prose :deep(li) { margin: 0.3rem 0; color: rgb(63 63 70); }
:global(.dark) .doc-prose :deep(li) { color: rgb(212 212 216); }
.doc-prose :deep(li::marker) { color: rgb(129 140 248); }
.doc-prose :deep(strong) { font-weight: 700; color: rgb(24 24 27); }
:global(.dark) .doc-prose :deep(strong) { color: rgb(244 244 245); }
.doc-prose :deep(a) { color: rgb(79 70 229); font-weight: 500; text-decoration: underline; text-underline-offset: 2px; }
:global(.dark) .doc-prose :deep(a) { color: rgb(165 180 252); }

.doc-prose :deep(code) {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.85em;
  padding: 0.12rem 0.4rem;
  border-radius: 0.375rem;
  background: rgb(244 244 245);
  color: rgb(190 24 93);
  white-space: nowrap;
}
:global(.dark) .doc-prose :deep(code) { background: rgb(39 39 42); color: rgb(244 114 182); }
.doc-prose :deep(pre) {
  background: rgb(24 24 27);
  color: rgb(228 228 231);
  border-radius: 0.75rem;
  padding: 1rem 1.1rem;
  overflow-x: auto;
  margin: 1rem 0;
  font-size: 0.85rem;
  line-height: 1.6;
}
.doc-prose :deep(pre code) { background: transparent; color: inherit; padding: 0; white-space: pre; }

.doc-prose :deep(blockquote) {
  border-left: 3px solid rgb(99 102 241);
  background: rgb(238 242 255);
  border-radius: 0 0.5rem 0.5rem 0;
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  color: rgb(55 48 163);
}
:global(.dark) .doc-prose :deep(blockquote) { background: rgba(99,102,241,0.10); color: rgb(199 210 254); }
.doc-prose :deep(blockquote p) { margin: 0.25rem 0; color: inherit; }

.doc-prose :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.1rem 0;
  font-size: 0.9rem;
  display: block;
  overflow-x: auto;
}
.doc-prose :deep(th),
.doc-prose :deep(td) {
  border: 1px solid rgb(228 228 231);
  padding: 0.5rem 0.7rem;
  text-align: left;
  vertical-align: top;
}
:global(.dark) .doc-prose :deep(th),
:global(.dark) .doc-prose :deep(td) { border-color: rgb(39 39 42); }
.doc-prose :deep(th) { background: rgb(244 244 245); font-weight: 700; }
:global(.dark) .doc-prose :deep(th) { background: rgb(39 39 42); }
.doc-prose :deep(tbody tr:nth-child(even)) { background: rgb(250 250 250); }
:global(.dark) .doc-prose :deep(tbody tr:nth-child(even)) { background: rgba(39,39,42,0.4); }

.doc-prose :deep(hr) { border: 0; border-top: 1px solid rgb(228 228 231); margin: 1.75rem 0; }
:global(.dark) .doc-prose :deep(hr) { border-top-color: rgb(39 39 42); }
</style>
