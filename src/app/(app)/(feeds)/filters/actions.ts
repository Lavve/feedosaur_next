'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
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
import { getTemplates } from '@/lib/db/notificationTemplates'
import { getSubscriptionDetails } from '@/lib/db/subscriptions'
import type { FilterDraft, SaveFilterResult } from '@/types/filters'
import { parseFilterDraft } from '@/utils/filterDraft'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const revalidateAll = () => revalidatePath(ROUTES.home, 'layout')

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
  const templateIds = getTemplates(user.id)
    .filter(({ event }) => event === 'filter')
    .map(({ id }) => id)
    .filter(id => draft.templateIds.includes(id))
  if (draft.notifies && templateIds.length === 0) {
    return { error: t('noTemplate') }
  }
  const checked = { ...draft, templateIds }
  const count = transaction(() =>
    filter
      ? changeFilter(user.id, filter, checked)
      : createFilter(user.id, checked)
  )
  revalidateAll()
  return { count }
}

export const removeFilter = async (id: number): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  deleteFilter(user.id, Number(id))
  revalidateAll()
  redirect(ROUTES.filters, RedirectType.replace)
}
