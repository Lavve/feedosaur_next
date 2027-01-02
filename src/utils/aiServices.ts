import { AI_COMPANIES, AI_OWN_SERVICES } from '@/constants/ai'
import type { AiCompany, AiOwnService, AiService } from '@/types/ai'
import { sortByName } from '@/utils/sortByName'

export const isOwnService = (service: AiService): service is AiOwnService =>
  AI_OWN_SERVICES.some(item => item === service)

const NAMED = [
  ...Object.entries(AI_COMPANIES).map(([service, { name }]) => ({
    service: service as AiCompany,
    name,
  })),
  { service: 'ollama' as const, name: 'Ollama' },
]

/** By name, but the one for everything else is last. */
export const AI_SERVICES: AiService[] = [
  ...sortByName(NAMED, 'en').map(({ service }) => service),
  'other',
]
