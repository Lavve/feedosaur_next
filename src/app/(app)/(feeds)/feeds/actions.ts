'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import {
  FETCH_INTERVALS_MINUTES,
  OPML_MAX_FEEDS,
  READ_AFTER_DAYS,
} from '@/constants/feeds'
import { ROUTES } from '@/constants/routes'
import { getFailureText } from '@/i18n/getFailureText'
import { getCurrentUser } from '@/lib/auth/session'
import { getCategoryFeeds } from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'
import {
  getSubscriptionSource,
  removeSubscription,
  setSubscriptionPaused,
} from '@/lib/db/subscriptions'
import * as manage from '@/lib/feeds/manageFeeds'
import { readOpml } from '@/lib/feeds/readOpml'
import type { CategoryChoice } from '@/types/categories'
import type {
  AddFeedState,
  EditFeedState,
  FindFeedState,
  ImportState,
} from '@/types/feeds'
import type { ChangeManyResult } from '@/types/selection'
import { getFeedArticlesPath } from '@/utils/articleQuery'
import { parseCategoryLook } from '@/utils/categoryDraft'
import { parseSite } from '@/utils/feedSite'
import { getText } from '@/utils/formData'
import { resolveUrl } from '@/utils/urls'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const revalidateAll = () => revalidatePath(ROUTES.home, 'layout')

export const findFeeds = async (
  _previous: FindFeedState,
  formData: FormData
): Promise<FindFeedState> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('feeds.errors')
  const address = getText(formData, 'address').trim()
  if (!address) {
    return { error: t('addressMissing') }
  }
  try {
    return { address, candidates: await manage.findFeeds(user.id, address) }
  } catch (error) {
    return { error: await getFailureText(error, user) }
  }
}

const readCategory = (formData: FormData) => ({
  category: getText(formData, 'category'),
  categoryLook: parseCategoryLook({
    color: formData.get('categoryColor'),
    icon: formData.get('categoryIcon'),
  }),
})

export const addFeed = async (
  _previous: AddFeedState,
  formData: FormData
): Promise<AddFeedState> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('feeds.errors')
  const url = resolveUrl(getText(formData, 'url'), 'https://localhost')
  if (!url) {
    return { error: t('notChosen') }
  }
  const id = await manage.addFeed(user.id, {
    url,
    customTitle: null,
    ...readCategory(formData),
    hasFullArticles: formData.has('fullArticles'),
  })
  if (id === null) {
    return { error: (await getTranslations('feeds'))('alreadyAdded') }
  }
  revalidateAll()
  redirect(ROUTES.feeds, RedirectType.replace)
}

export const importFeeds = async (
  _previous: ImportState,
  formData: FormData
): Promise<ImportState> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('feeds.errors')
  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return { error: t('fileMissing') }
  }
  const feeds = await readOpml(file)
  if (typeof feeds === 'string') {
    return { error: t(feeds, { max: OPML_MAX_FEEDS }) }
  }
  const result = manage.importFeeds(user.id, feeds)
  revalidateAll()
  return { result }
}

/** Anything else is what is not chosen: automatic, or never. */
const toChoice = (choices: number[], value: string) =>
  choices.find(choice => String(choice) === value) ?? null

export const editFeed = async (
  _previous: EditFeedState,
  formData: FormData
): Promise<EditFeedState> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('feeds.errors')
  const id = Number(getText(formData, 'id'))
  const address = getText(formData, 'address').trim()
  if (!address) {
    return { error: t('addressMissing') }
  }
  const site = getText(formData, 'site').trim()
  const customSiteUrl = site ? parseSite(site) : null
  if (site && !customSiteUrl) {
    return { error: t('invalidSite') }
  }

  let result: Awaited<ReturnType<typeof manage.changeFeed>>
  try {
    result = await manage.changeFeed(user.id, id, address, () => ({
      customTitle: getText(formData, 'title'),
      customSiteUrl,
      ...readCategory(formData),
      intervalMinutes: toChoice(
        FETCH_INTERVALS_MINUTES,
        getText(formData, 'interval')
      ),
      readAfterDays: toChoice(
        READ_AFTER_DAYS,
        getText(formData, 'readAfterDays')
      ),
      hasFullArticles: formData.has('fullArticles'),
    }))
  } catch (error) {
    return { error: await getFailureText(error, user) }
  }
  if (result === 'alreadyAdded') {
    return { error: (await getTranslations('feeds'))('alreadyAdded') }
  }
  if (result !== 'saved') {
    return { error: t(result) }
  }
  revalidateAll()
  redirect(
    getText(formData, 'returnTo') === 'articles'
      ? getFeedArticlesPath(id)
      : ROUTES.feeds,
    RedirectType.replace
  )
}

export const removeFeed = async (
  subscriptionId: number
): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  transaction(() => removeSubscription(user.id, Number(subscriptionId)))
  revalidateAll()
  redirect(ROUTES.feeds, RedirectType.replace)
}

export const pauseFeed = async (
  subscriptionId: number,
  isPaused: boolean
): Promise<{ error?: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const isFound = transaction(() =>
    setSubscriptionPaused(user.id, Number(subscriptionId), isPaused === true)
  )
  if (!isFound) {
    return { error: (await getTranslations('feeds.errors'))('notFound') }
  }
  revalidateAll()
  return {}
}

const changeChosen = async (
  ids: number[],
  change: (userId: number, id: number) => void
): Promise<ChangeManyResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const chosen = Array.isArray(ids)
    ? getCategoryFeeds(user.id).filter(({ id }) => ids.includes(id))
    : []
  transaction(() => {
    for (const { id } of chosen) {
      change(user.id, id)
    }
  })
  revalidateAll()
  return { count: chosen.length }
}

export const pauseFeeds = async (ids: number[], isPaused: boolean) =>
  changeChosen(ids, (userId, id) => {
    // One that was running already would be fetched again
    if (getSubscriptionSource(userId, id)?.isPaused !== isPaused) {
      setSubscriptionPaused(userId, id, isPaused === true)
    }
  })

export const moveFeeds = async (
  ids: number[],
  { name, color, icon }: CategoryChoice
) =>
  changeChosen(ids, (userId, id) =>
    manage.moveFeed(
      userId,
      id,
      String(name),
      parseCategoryLook({ color, icon })
    )
  )

export const removeFeeds = async (ids: number[]) =>
  changeChosen(ids, removeSubscription)
