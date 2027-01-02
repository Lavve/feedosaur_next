import { getAiErrorText } from '@/i18n/aiErrorText'
import { findModels } from '@/lib/ai/findModels'
import { readAiDraft } from '@/lib/ai/readAiDraft'
import { withUser } from '@/lib/api/withUser'
import type { AiModelsResult } from '@/types/ai'

const answer = (result: AiModelsResult) => Response.json(result)

export const POST = withUser(async (request, user) => {
  const draft = await readAiDraft(request, user.id)
  if (typeof draft === 'string') {
    return answer({ error: draft })
  }
  try {
    return answer({ error: null, models: await findModels(draft) })
  } catch (cause) {
    return answer({ error: await getAiErrorText(cause, user.role === 'admin') })
  }
})
