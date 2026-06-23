import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const dir = join(here, '..', 'app', 'assets', 'data', 'questions')

const FILES = [
  ['agent-architecture', 'agent-architecture.json'],
  ['claude-code-config', 'claude-code-config.json'],
  ['prompt-engineering', 'prompt-engineering.json'],
  ['tool-mcp-design', 'tool-mcp-design.json'],
  ['context-reliability', 'context-reliability.json'],
  ['agent-architecture', 'agent-architecture-2.json'],
  ['claude-code-config', 'claude-code-config-2.json'],
  ['prompt-engineering', 'prompt-engineering-2.json'],
  ['tool-mcp-design', 'tool-mcp-design-2.json'],
  ['context-reliability', 'context-reliability-2.json'],
]

const DOMAINS = [...new Set(FILES.map(([d]) => d))]
const SCENARIOS = [
  'customer-support', 'code-generation', 'multi-agent-research',
  'developer-productivity', 'ci-cd-integration', 'structured-data-extraction',
]
const DIFFS = ['easy', 'medium', 'hard']
const LETTERS = ['A', 'B', 'C', 'D']

let errors = 0
const err = (m) => { console.error('  ✗ ' + m); errors++ }

const all = []
const ids = new Set()

for (const [domain, file] of FILES) {
  let arr
  try {
    arr = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  } catch (e) {
    err(`${file} does not parse: ${e.message}`)
    continue
  }
  if (!Array.isArray(arr)) { err(`${file} is not an array`); continue }

  arr.forEach((q, i) => {
    const at = `${file}[${i}] ${q?.id ?? '?'}`
    if (!q.id) err(`${at}: missing id`)
    else if (ids.has(q.id)) err(`${at}: duplicate id`)
    else ids.add(q.id)

    if (q.domain !== domain) err(`${at}: domain "${q.domain}" != file domain "${domain}"`)
    if (!SCENARIOS.includes(q.scenario)) err(`${at}: bad scenario "${q.scenario}"`)
    if (!DIFFS.includes(q.difficulty)) err(`${at}: bad difficulty "${q.difficulty}"`)
    if (typeof q.question !== 'string' || q.question.length < 10) err(`${at}: question too short/missing`)
    if (typeof q.explanation !== 'string' || q.explanation.length < 20) err(`${at}: explanation too short/missing`)
    if (!Array.isArray(q.options) || q.options.length !== 4) err(`${at}: must have exactly 4 options`)
    else {
      const optIds = q.options.map((o) => o.id)
      if (JSON.stringify(optIds) !== JSON.stringify(LETTERS)) err(`${at}: option ids must be A,B,C,D in order — got ${optIds}`)
      q.options.forEach((o) => {
        if (typeof o.text !== 'string' || o.text.length < 1) err(`${at}: option ${o.id} empty`)
      })
    }
    if (!LETTERS.includes(q.correctAnswer)) err(`${at}: bad correctAnswer "${q.correctAnswer}"`)
    if (!Array.isArray(q.tags) || q.tags.length < 1) err(`${at}: needs >=1 tag`)
    if (typeof q.taskStatement !== 'string') err(`${at}: missing taskStatement`)
    all.push(q)
  })
}

// ---- Aggregate report ----
console.log('\n=== Question Bank Validation ===\n')
console.log(`Total questions: ${all.length}`)

console.log('\nBy domain:')
for (const d of DOMAINS) {
  const inD = all.filter((q) => q.domain === d)
  const letters = LETTERS.map((L) => inD.filter((q) => q.correctAnswer === L).length).join('/')
  console.log(`  ${d.padEnd(22)} ${String(inD.length).padStart(3)}   letters A/B/C/D = ${letters}`)
}

console.log('\nBy scenario:')
for (const s of SCENARIOS) {
  console.log(`  ${s.padEnd(28)} ${String(all.filter((q) => q.scenario === s).length).padStart(3)}`)
}

console.log('\nBy difficulty:')
for (const d of DIFFS) {
  console.log(`  ${d.padEnd(8)} ${String(all.filter((q) => q.difficulty === d).length).padStart(3)}`)
}

console.log('\nCorrect-letter balance (overall):')
for (const L of LETTERS) {
  const n = all.filter((q) => q.correctAnswer === L).length
  const pct = ((n / all.length) * 100).toFixed(1)
  console.log(`  ${L}: ${String(n).padStart(3)}  (${pct}%)`)
}

// Scenario coverage per domain (each scenario must have at least 1 q in each domain for a 4-of-6 lock not to starve)
console.log('\nScenario x domain coverage (min per scenario across domains):')
for (const s of SCENARIOS) {
  const counts = DOMAINS.map((d) => all.filter((q) => q.scenario === s && q.domain === d).length)
  const min = Math.min(...counts)
  console.log(`  ${s.padEnd(28)} ${counts.join(' ')}  (min ${min})`)
  if (min === 0) err(`scenario "${s}" has 0 questions in some domain — proportional 4-of-6 sampling may under-fill`)
}

// ---- Near-duplicate detection (Jaccard over question-stem word sets) ----
const norm = (s) =>
  new Set(
    (s || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3),
  )
const jaccard = (a, b) => {
  let inter = 0
  for (const w of a) if (b.has(w)) inter++
  return inter / (a.size + b.size - inter || 1)
}
const stems = all.map((q) => ({ id: q.id, set: norm(q.question) }))
const dupes = []
for (let i = 0; i < stems.length; i++) {
  for (let j = i + 1; j < stems.length; j++) {
    const sim = jaccard(stems[i].set, stems[j].set)
    if (sim >= 0.82) dupes.push([stems[i].id, stems[j].id, sim.toFixed(2)])
  }
}
console.log(`\nNear-duplicate stems (Jaccard >= 0.82): ${dupes.length}`)
for (const [a, b, s] of dupes.slice(0, 25)) console.log(`  ${a}  ~  ${b}  (${s})`)
if (dupes.length > 25) console.log(`  …and ${dupes.length - 25} more`)

console.log('\n' + (errors === 0 ? '✓ ALL CHECKS PASSED' : `✗ ${errors} ERROR(S) FOUND`))
process.exit(errors === 0 ? 0 : 1)
