'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import {
  changeFilter,
  createFilter,
  deleteFilter,
  getFilter,
  getFilters,
  hasFilterPlace,
  setFilterEnabled,
} from '@/lib/db/filters'
import { getTemplates } from '@/lib/db/notificationTemplates'
import type { Filter, FilterDraft, SaveFilterResult } from '@/types/filters'
import type { ChangeManyResult } from '@/types/selection'
import { parseFilterDraft } from '@/utils/filterDraft'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const revalidateAll = () => revalidatePath(ROUTES.home, 'layout')

export const saveFilter = async (
  id: number | null,
  input: FilterDraft,
  isEnabled: boolean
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
  if (!hasFilterPlace(user.id, draft)) {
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
      ? changeFilter(user.id, filter, checked, isEnabled === true)
      : createFilter(user.id, checked).count
  )
  revalidateAll()
  return { count }
}

export const removeFilter = async (
  id: number,
  returnTo: string
): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  deleteFilter(user.id, Number(id))
  revalidateAll()
  redirect(returnTo, RedirectType.replace)
}

const changeChosen = async (
  ids: number[],
  change: (userId: number, filter: Filter) => void
): Promise<ChangeManyResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const chosen = Array.isArray(ids)
    ? getFilters(user.id).filter(({ id }) => ids.includes(id))
    : []
  transaction(() => {
    for (const filter of chosen) {
      change(user.id, filter)
    }
  })
  revalidateAll()
  return { count: chosen.length }
}

export const switchFilters = async (ids: number[], isEnabled: boolean) =>
  changeChosen(ids, (userId, filter) => {
    if (filter.isEnabled !== isEnabled) {
      setFilterEnabled(userId, filter, isEnabled === true)
    }
  })

export const removeFilters = async (ids: number[]) =>
  changeChosen(ids, (userId, { id }) => deleteFilter(userId, id))
