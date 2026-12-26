'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { OPML_MAX_BYTES, OPML_MAX_FEEDS } from '@/constants/feeds'
import { ROUTES } from '@/constants/routes'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import { getCurrentUser } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import {
  addSubscription,
  getSubscribedFeed,
  getSubscribedUrls,
} from '@/lib/db/subscriptions'
import { discoverFeeds } from '@/lib/feeds/discoverFeeds'
import { toFeedError } from '@/lib/feeds/errors'
import { parseOpml } from '@/lib/feeds/parseOpml'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type {
  AddFeedState,
  FindFeedState,
  ImportState,
  OpmlFeed,
} from '@/types/feeds'
import { getText } from '@/utils/formData'
import { resolveUrl } from '@/utils/urls'

const CATEGORY_MAX_LENGTH = 100

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const getReason = async (error: unknown) =>
  getFeedErrorText(await getTranslations('feedErrors'), toFeedError(error).code)

/** Also the menu, which shows how many feeds are failing. */
const revalidateAll = () => revalidatePath(ROUTES.home, 'layout')

const cleanCategory = (name: string | null) =>
  name?.trim().slice(0, CATEGORY_MAX_LENGTH) || null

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
    const feeds = await discoverFeeds(address)
    const subscribed = getSubscribedUrls(user.id)
    return {
      candidates: feeds.map(feed => ({
        ...feed,
        isSubscribed: subscribed.has(feed.url),
      })),
    }
  } catch (error) {
    return { error: await getReason(error) }
  }
}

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
  const feedId = transaction(() =>
    addSubscription(user.id, {
      url,
      title: new URL(url).hostname,
      customTitle: null,
      category: cleanCategory(getText(formData, 'category')),
    })
  )
  if (feedId === null) {
    return { error: (await getTranslations('feeds'))('alreadyAdded') }
  }
  try {
    await refreshFeed({
      id: feedId,
      url,
      etag: null,
      lastModified: null,
      errorCount: 0,
    })
  } catch {
    // The reason is saved and shown in the list, and the worker tries again
  }
  revalidateAll()
  redirect(ROUTES.feeds)
}

const importAll = (userId: number, feeds: OpmlFeed[]) =>
  transaction(() => {
    const result = { added: 0, existing: 0, invalid: 0 }
    for (const { url, title, category } of feeds) {
      if (!url) {
        result.invalid++
        continue
      }
      const feedId = addSubscription(userId, {
        url,
        title: title ?? new URL(url).hostname,
        customTitle: title,
        category: cleanCategory(category),
      })
      if (feedId === null) {
        result.existing++
      } else {
        result.added++
      }
    }
    return result
  })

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
  if (file.size > OPML_MAX_BYTES) {
    return { error: t('fileTooLarge') }
  }
  const feeds = parseOpml(await file.text())
  if (!feeds) {
    return { error: t('notOpml') }
  }
  if (feeds.length === 0) {
    return { error: t('fileEmpty') }
  }
  if (feeds.length > OPML_MAX_FEEDS) {
    return { error: t('tooManyFeeds', { max: OPML_MAX_FEEDS }) }
  }
  const result = importAll(user.id, feeds)
  revalidateAll()
  return { result }
}

/** Returns the reason when the feed still fails. */
export const retryFeed = async (
  subscriptionId: number
): Promise<{ error?: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const feed = getSubscribedFeed(user.id, Number(subscriptionId))
  if (!feed) {
    return { error: (await getTranslations('feeds.errors'))('notFound') }
  }
  try {
    await refreshFeed(feed)
    return {}
  } catch (error) {
    return { error: await getReason(error) }
  } finally {
    revalidateAll()
  }
}
