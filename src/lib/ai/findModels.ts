import { AI_MODEL_MAX_LENGTH, AI_MODELS_TIMEOUT_MS } from '@/constants/ai'
import { AiError } from '@/lib/ai/AiError'
import { requestAi } from '@/lib/ai/requestAi'
import type { AiSettings } from '@/types/ai'

export const findModels = async (settings: AiSettings) => {
  const path = settings.service === 'claude' ? '/models?limit=1000' : '/models'
  const answer = await requestAi(
    settings,
    path,
    AbortSignal.timeout(AI_MODELS_TIMEOUT_MS)
  )
  const models = Array.isArray(answer)
    ? answer
    : (answer as { data?: unknown }).data
  if (!Array.isArray(models)) {
    throw new AiError('not_ai', 'The address is not an AI service')
  }
  const ids = models
    .map(model => model?.id)
    .filter(
      (id): id is string =>
        typeof id === 'string' && id !== '' && id.length <= AI_MODEL_MAX_LENGTH
    )
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b))
}
