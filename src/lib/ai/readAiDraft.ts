import type { NextRequest } from 'next/server'
import { getTranslations } from 'next-intl/server'
import { readJson } from '@/lib/api/withUser'
import { getAiSettings } from '@/lib/db/aiSettings'
import { isFeatureOn } from '@/lib/db/features'
import type { AiSettings } from '@/types/ai'
import { parseAiDraft } from '@/utils/aiDraft'

/** Returns a text when something is wrong. */
export const readAiDraft = async (
  request: NextRequest,
  userId: number
): Promise<AiSettings | string> => {
  const t = await getTranslations('ai.errors')
  if (!isFeatureOn('ai')) {
    return t('off')
  }
  const draft = parseAiDraft(
    (await readJson(request)) ?? {},
    getAiSettings(userId)
  )
  return typeof draft === 'string' ? t(draft) : draft
}
