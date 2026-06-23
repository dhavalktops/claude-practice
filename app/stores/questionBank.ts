import { defineStore } from 'pinia'
import type { Question } from '~/types'
import agentArchitecture from '~/assets/data/questions/agent-architecture.json'
import claudeCodeConfig from '~/assets/data/questions/claude-code-config.json'
import promptEngineering from '~/assets/data/questions/prompt-engineering.json'
import toolMcpDesign from '~/assets/data/questions/tool-mcp-design.json'
import contextReliability from '~/assets/data/questions/context-reliability.json'
import agentArchitecture2 from '~/assets/data/questions/agent-architecture-2.json'
import claudeCodeConfig2 from '~/assets/data/questions/claude-code-config-2.json'
import promptEngineering2 from '~/assets/data/questions/prompt-engineering-2.json'
import toolMcpDesign2 from '~/assets/data/questions/tool-mcp-design-2.json'
import contextReliability2 from '~/assets/data/questions/context-reliability-2.json'

const allQuestions = [
  ...agentArchitecture,
  ...claudeCodeConfig,
  ...promptEngineering,
  ...toolMcpDesign,
  ...contextReliability,
  ...agentArchitecture2,
  ...claudeCodeConfig2,
  ...promptEngineering2,
  ...toolMcpDesign2,
  ...contextReliability2,
] as Question[]

export const useQuestionBank = defineStore('questionBank', {
  state: () => ({
    questions: allQuestions,
  }),
  getters: {
    total: (s) => s.questions.length,
    byId: (s) => (id: string) => s.questions.find((q) => q.id === id),
    countByDomain: (s) => {
      const m: Record<string, number> = {}
      for (const q of s.questions) m[q.domain] = (m[q.domain] || 0) + 1
      return m
    },
    countByScenario: (s) => {
      const m: Record<string, number> = {}
      for (const q of s.questions) m[q.scenario] = (m[q.scenario] || 0) + 1
      return m
    },
  },
})
