'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { getCategory } from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'
import {
  changeFilter,
  createFilter,
  deleteFilter,
  getFilter,
} from '@/lib/db/filters'
import { getSubscriptionDetails } from '@/lib/db/subscriptions'
import type { FilterDraft, SaveFilterResult } from '@/types/filters'
import { parseFilterDraft } from '@/utils/filterDraft'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

/** Also the numbers in the menu. */
const revalidateAll = () => revalidatePath(ROUTES.home, 'layout')

/** Creates a filter when the id is null. Works on existing articles at once. */
export const saveFilter = async (
  id: number | null,
  input: FilterDraft
): Promise<SaveFilterResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('filters.errors')
  const draft = parseFilterDraft(input)
  if (!draft) {
    return { error: t('invalid') }
  }
  const { subscriptionId, categoryId } = draft
  if (
    (subscriptionId !== null &&
      !getSubscriptionDetails(user.id, subscriptionId)) ||
    (categoryId !== null && !getCategory(user.id, categoryId))
  ) {
    return { error: t('placeNotFound') }
  }
  const filter = id === null ? null : getFilter(user.id, Number(id))
  if (id !== null && !filter) {
    return { error: t('notFound') }
  }
  const count = transaction(() =>
    filter ? changeFilter(user.id, filter, draft) : createFilter(user.id, draft)
  )
  revalidateAll()
  return { count }
}

/** Goes to the list of filters, and returns only when something is wrong. */
export const removeFilter = async (id: number): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  deleteFilter(user.id, Number(id))
  revalidateAll()
  redirect(ROUTES.filters)
}
