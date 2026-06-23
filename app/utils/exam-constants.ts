import type { DomainId, ScenarioId } from '~/types'

export const DOMAINS: { id: DomainId; label: string; short: string; weight: number; color: string }[] = [
  { id: 'agent-architecture',  label: 'Agent Architecture & Orchestration', short: 'Agent Arch',   weight: 0.27, color: 'indigo'  },
  { id: 'claude-code-config',  label: 'Claude Code Configuration & Workflows', short: 'Claude Code', weight: 0.20, color: 'violet'  },
  { id: 'prompt-engineering',  label: 'Prompt Engineering & Structured Output', short: 'Prompts',   weight: 0.20, color: 'fuchsia' },
  { id: 'tool-mcp-design',     label: 'Tool Design & MCP Integration',     short: 'Tool/MCP',    weight: 0.18, color: 'cyan'    },
  { id: 'context-reliability', label: 'Context Management & Reliability', short: 'Context',     weight: 0.15, color: 'emerald' },
]

export const DOMAIN_WEIGHTS: Record<DomainId, number> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d.weight]),
) as Record<DomainId, number>

export const DOMAIN_LABELS: Record<DomainId, string> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d.label]),
) as Record<DomainId, string>

export const DOMAIN_SHORT: Record<DomainId, string> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d.short]),
) as Record<DomainId, string>

export const DOMAIN_COLOR: Record<DomainId, string> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d.color]),
) as Record<DomainId, string>

export const SCENARIOS: { id: ScenarioId; label: string; short: string }[] = [
  { id: 'customer-support',          label: 'Customer Support Resolution Agent', short: 'Customer Support' },
  { id: 'code-generation',           label: 'Code Generation with Claude Code',  short: 'Code Generation' },
  { id: 'multi-agent-research',      label: 'Multi-Agent Research System',       short: 'Multi-Agent Research' },
  { id: 'developer-productivity',    label: 'Developer Productivity with Claude', short: 'Dev Productivity' },
  { id: 'ci-cd-integration',         label: 'Claude Code for Continuous Integration', short: 'CI/CD' },
  { id: 'structured-data-extraction',label: 'Structured Data Extraction',        short: 'Data Extraction' },
]

export const SCENARIO_LABELS: Record<ScenarioId, string> = Object.fromEntries(
  SCENARIOS.map((s) => [s.id, s.label]),
) as Record<ScenarioId, string>

export const SCENARIO_SHORT: Record<ScenarioId, string> = Object.fromEntries(
  SCENARIOS.map((s) => [s.id, s.short]),
) as Record<ScenarioId, string>

export const SESSION_LENGTHS = [10, 20, 40, 60] as const
export const SCENARIOS_PER_SESSION = 4
export const PASSING_SCORE_PERCENT = 72 // 720/1000
export const REAL_EXAM_QUESTIONS = 60
export const REAL_EXAM_MINUTES = 120
