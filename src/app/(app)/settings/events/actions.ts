'use server'

import { revalidatePath } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { setEventsRead } from '@/lib/db/events'

/** All of them when there are no ids. */
export const markEvents = async (
  ids: number[] | null,
  isRead: boolean
): Promise<{ error: string | null }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: (await getTranslations('common'))('signedOut') }
  }
  setEventsRead(
    user.id,
    Array.isArray(ids) ? ids.map(Number) : null,
    isRead === true
  )
  revalidatePath(ROUTES.home, 'layout')
  return { error: null }
}
