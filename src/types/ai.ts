import type { AI_COMPANIES, AI_OWN_SERVICES } from '@/constants/ai'

export type AiCompany = keyof typeof AI_COMPANIES

export type AiOwnService = (typeof AI_OWN_SERVICES)[number]

export type AiService = AiCompany | AiOwnService

export type AiSettings = {
  service: AiService
  /** Empty for the services whose address is known. */
  url: string
  /** Never sent to the browser. */
  key: string
  model: string
}

export type SavedAi = Omit<AiSettings, 'key'> & {
  hasKey: boolean
  savedAt: number
}

export type AiQuestion = {
  instructions: string
  text: string
  maxTokens: number
  timeoutMs: number
}

export type AiModelsResult =
  { error: string } | { error: null; models: string[] }

export type AiTestResult = { error: string } | { error: null; answer: string }
