'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import {
  deleteAiSettings,
  getAiSettings,
  saveAiSettings,
} from '@/lib/db/aiSettings'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import type { AiSettings } from '@/types/ai'
import { parseAiDraft } from '@/utils/aiDraft'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

export const submitAi = async (
  input: AiSettings
): Promise<{ error: string | null }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('ai.errors')
  if (!isFeatureOn('ai')) {
    return { error: t('off') }
  }
  const draft = parseAiDraft(input, getAiSettings(user.id))
  if (typeof draft === 'string') {
    return { error: t(draft) }
  }
  if (!draft.model) {
    return { error: t('model') }
  }
  transaction(() => saveAiSettings(user.id, draft))
  revalidatePath(ROUTES.home, 'layout')
  return { error: null }
}

export const removeAi = async (): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  transaction(() => deleteAiSettings(user.id))
  revalidatePath(ROUTES.home, 'layout')
  redirect(ROUTES.ai, RedirectType.replace)
}
