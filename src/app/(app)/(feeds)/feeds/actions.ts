'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import {
  FEED_NAME_MAX_LENGTH,
  FETCH_INTERVALS_MINUTES,
  OPML_MAX_BYTES,
  OPML_MAX_FEEDS,
} from '@/constants/feeds'
import { ROUTES } from '@/constants/routes'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import { getCurrentUser } from '@/lib/auth/session'
import { getCategoryNames } from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'
import { isPluginEnabled } from '@/lib/db/plugins'
import {
  addSubscription,
  changeSubscription,
  getSubscribedFeed,
  getSubscribedUrls,
  moveSubscription,
  removeSubscription,
  setSubscriptionPaused,
} from '@/lib/db/subscriptions'
import { discoverFeeds } from '@/lib/feeds/discoverFeeds'
import { toFeedError } from '@/lib/feeds/errors'
import { parseOpml } from '@/lib/feeds/parseOpml'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type { User } from '@/types/auth'
import type {
  AddFeedState,
  EditFeedState,
  FeedToFetch,
  FindFeedState,
  ImportState,
  OpmlFeed,
  RefreshResult,
} from '@/types/feeds'
import { getFeedArticlesPath } from '@/utils/articleQuery'
import { parseSite } from '@/utils/feedSite'
import { getText } from '@/utils/formData'
import { truncate } from '@/utils/text'
import { resolveUrl } from '@/utils/urls'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const getReason = async (error: unknown, { role }: User) =>
  getFeedErrorText(
    await getTranslations('feedErrors'),
    toFeedError(error).code,
    role === 'admin'
  )

const revalidateAll = () => revalidatePath(ROUTES.home, 'layout')

const shorten = (name: string | null, maxLength: number) =>
  truncate(name?.trim() ?? '', maxLength) || null

/** A category from before there was a limit keeps its name. */
const cleanCategory = (userId: number, name: string | null) =>
  getCategoryNames(userId).find(existing => existing === name?.trim()) ??
  shorten(name, CATEGORY_NAME_MAX_LENGTH)

const refreshQuietly = (feed: FeedToFetch) =>
  refreshFeed(feed).catch(() => undefined)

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
    return { error: await getReason(error, user) }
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
      category: cleanCategory(user.id, getText(formData, 'category')),
      hasFullArticles:
        isPluginEnabled('full-articles') && formData.has('fullArticles'),
    })
  )
  if (feedId === null) {
    return { error: (await getTranslations('feeds'))('alreadyAdded') }
  }
  await refreshQuietly({
    id: feedId,
    url,
    etag: null,
    lastModified: null,
    errorCount: 0,
  })
  revalidateAll()
  redirect(ROUTES.feeds, RedirectType.replace)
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
        customTitle: shorten(title, FEED_NAME_MAX_LENGTH),
        category: cleanCategory(userId, category),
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

export const refetchFeed = async (
  subscriptionId: number
): Promise<{ error: string } | RefreshResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const feed = getSubscribedFeed(user.id, Number(subscriptionId))
  if (!feed) {
    return { error: (await getTranslations('feeds.errors'))('notFound') }
  }
  try {
    return await refreshFeed(feed)
  } catch (error) {
    return { error: await getReason(error, user) }
  } finally {
    revalidateAll()
  }
}

const findNewAddress = async (address: string) => {
  const feeds = await discoverFeeds(address)
  return feeds.length === 1 ? feeds[0] : null
}

const toInterval = (value: string) => {
  const minutes = Number(value)
  return FETCH_INTERVALS_MINUTES.includes(minutes) ? minutes : null
}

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
  const feed = getSubscribedFeed(user.id, id)
  if (!feed) {
    return { error: t('notFound') }
  }
  const address = getText(formData, 'address').trim()
  if (!address) {
    return { error: t('addressMissing') }
  }
  const site = getText(formData, 'site').trim()
  const customSiteUrl = site ? parseSite(site) : null
  if (site && !customSiteUrl) {
    return { error: t('invalidSite') }
  }

  let moved: { url: string; title: string } | null = null
  if (address !== feed.url) {
    try {
      moved = await findNewAddress(address)
    } catch (error) {
      return { error: await getReason(error, user) }
    }
    if (!moved) {
      return { error: t('severalFeeds') }
    }
  }
  const newFeed = moved && moved.url !== feed.url ? moved : null
  const isSaved = transaction(() => {
    if (newFeed && !moveSubscription(user.id, id, feed, newFeed)) {
      return false
    }
    changeSubscription(user.id, id, {
      customTitle: shorten(getText(formData, 'title'), FEED_NAME_MAX_LENGTH),
      customSiteUrl,
      category: cleanCategory(user.id, getText(formData, 'category')),
      intervalMinutes: toInterval(getText(formData, 'interval')),
      hasFullArticles: isPluginEnabled('full-articles')
        ? formData.has('fullArticles')
        : null,
    })
    return true
  })
  if (!isSaved) {
    return { error: (await getTranslations('feeds'))('alreadyAdded') }
  }
  const movedFeed = newFeed && getSubscribedFeed(user.id, id)
  if (movedFeed) {
    await refreshQuietly(movedFeed)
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
