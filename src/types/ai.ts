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

/** What a service had when the user last asked. */
export type AiModels = Pick<AiSettings, 'service' | 'url'> & {
  names: string[]
  fetchedAt: number
}

export type AiQuestion = {
  instructions: string
  text: string
  maxTokens: number
  signal: AbortSignal
}

/** Whether a summary can be made: turned off for everyone, or not connected. */
export type AiState = 'on' | 'missing' | 'off'

export type ArticleToSummarize = { title: string; feed: string; html: string }

export type AiModelsResult =
  { error: string } | { error: null; models: string[] }

export type AiTestResult = { error: string } | { error: null; answer: string }
