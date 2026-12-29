'use server'

import { revalidatePath } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { API_KEY_NAME_MAX_LENGTH } from '@/constants/api'
import { ROUTES } from '@/constants/routes'
import { getPasswordError } from '@/lib/auth/getPasswordError'
import { getCurrentUser } from '@/lib/auth/session'
import { createApiKey, deleteApiKey } from '@/lib/db/apiKeys'
import type { AddApiKeyResult, ApiKeyDraft } from '@/types/apiKeys'
import { truncate } from '@/utils/text'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

/** A key works for as long as it exists, so it needs the password. */
export const submitApiKey = async (
  input: ApiKeyDraft
): Promise<AddApiKeyResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { errors: { form: await getSignedOutText() } }
  }
  const name = truncate(String(input.name).trim(), API_KEY_NAME_MAX_LENGTH)
  if (!name) {
    const t = await getTranslations('apiKeys.errors')
    return { errors: { name: t('nameMissing') } }
  }
  const currentPassword = await getPasswordError(
    user,
    String(input.currentPassword)
  )
  if (currentPassword) {
    return { errors: { currentPassword } }
  }
  const access = input.access === 'write' ? 'write' : 'read'
  const key = createApiKey(user.id, { name, access })
  revalidatePath(ROUTES.settings, 'layout')
  return { key }
}

export const removeApiKey = async (id: number): Promise<{ error?: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  deleteApiKey(user.id, Number(id))
  revalidatePath(ROUTES.settings, 'layout')
  return {}
}
