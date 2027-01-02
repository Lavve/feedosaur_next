import { AI_SMALL_MODELS } from '@/constants/ai'
import type { AiService } from '@/types/ai'
import { isOwnService } from '@/utils/aiServices'

/** The newest small one, which is cheap and enough for a summary. */
export const findSmallModel = (service: AiService, models: string[]) => {
  const pattern = isOwnService(service) ? undefined : AI_SMALL_MODELS[service]
  return (
    models
      .filter(model => pattern?.test(model))
      .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
      .at(0) ?? null
  )
}
