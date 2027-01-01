import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import { FEED_NAME_MAX_LENGTH } from '@/constants/feeds'
import {
  getCategoryNames,
  getOrCreateCategory,
  setSubscriptionCategory,
} from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'
import { isPluginEnabled } from '@/lib/db/plugins'
import {
  addSubscription,
  changeSubscription,
  getSubscribedFeed,
  getSubscribedUrls,
  getSubscriptionId,
  moveSubscription,
} from '@/lib/db/subscriptions'
import { discoverFeeds } from '@/lib/feeds/discoverFeeds'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type { CategoryLook } from '@/types/categories'
import type {
  FeedCandidate,
  FeedToFetch,
  ImportResult,
  OpmlFeed,
  SubscriptionChanges,
} from '@/types/feeds'
import { truncate } from '@/utils/text'

const shorten = (name: string | null, maxLength: number) =>
  truncate(name?.trim() ?? '', maxLength) || null

/** A category from before there was a limit keeps its name. */
const cleanCategory = (userId: number, name: string | null) =>
  getCategoryNames(userId).find(existing => existing === name?.trim()) ??
  shorten(name, CATEGORY_NAME_MAX_LENGTH)

const refreshQuietly = (feed: FeedToFetch) =>
  refreshFeed(feed).catch(() => undefined)

/** Throws a FeedError when there is none. */
export const findFeeds = async (
  userId: number,
  address: string
): Promise<FeedCandidate[]> => {
  const feeds = await discoverFeeds(address)
  const subscribed = getSubscribedUrls(userId)
  return feeds.map(feed => ({
    ...feed,
    isSubscribed: subscribed.has(feed.url),
  }))
}

type NewFeed = {
  url: string
  customTitle: string | null
  category: string | null
  categoryLook?: CategoryLook
  hasFullArticles: boolean
}

/** Returns the id of the subscription, or null when the user already has it. */
export const addFeed = async (
  userId: number,
  { url, customTitle, category, categoryLook, hasFullArticles }: NewFeed
) => {
  const feedId = transaction(() =>
    addSubscription(userId, {
      url,
      title: new URL(url).hostname,
      customTitle: shorten(customTitle, FEED_NAME_MAX_LENGTH),
      category: cleanCategory(userId, category),
      categoryLook,
      hasFullArticles: isPluginEnabled('full-articles') && hasFullArticles,
    })
  )
  if (feedId === null) {
    return null
  }
  await refreshQuietly({
    id: feedId,
    url,
    etag: null,
    lastModified: null,
    errorCount: 0,
  })
  return getSubscriptionId(userId, feedId)
}

export const importFeeds = (userId: number, feeds: OpmlFeed[]): ImportResult =>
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

type ChangeResult = 'saved' | 'notFound' | 'severalFeeds' | 'alreadyAdded'

/**
 * Throws a FeedError when there is no feed at a new address. The changes are
 * asked for last, so that nothing is lost while the address is looked up.
 */
export const changeFeed = async (
  userId: number,
  id: number,
  address: string | null,
  getChanges: () => SubscriptionChanges
): Promise<ChangeResult> => {
  const feed = getSubscribedFeed(userId, id)
  if (!feed) {
    return 'notFound'
  }
  let newFeed: { url: string; title: string } | null = null
  if (address !== null && address !== feed.url) {
    const found = await discoverFeeds(address)
    if (found.length !== 1) {
      return 'severalFeeds'
    }
    newFeed = found[0].url === feed.url ? null : found[0]
  }
  const isSaved = transaction(() => {
    if (newFeed && !moveSubscription(userId, id, feed, newFeed)) {
      return false
    }
    const changes = getChanges()
    changeSubscription(userId, id, {
      ...changes,
      customTitle: shorten(changes.customTitle, FEED_NAME_MAX_LENGTH),
      category: cleanCategory(userId, changes.category),
      hasFullArticles: isPluginEnabled('full-articles')
        ? changes.hasFullArticles
        : null,
    })
    return true
  })
  if (!isSaved) {
    return 'alreadyAdded'
  }
  const movedFeed = newFeed && getSubscribedFeed(userId, id)
  if (movedFeed) {
    await refreshQuietly(movedFeed)
  }
  return 'saved'
}

/** Must run in a transaction. An empty name means no category. */
export const moveFeed = (
  userId: number,
  subscriptionId: number,
  name: string,
  look: CategoryLook
) => {
  const category = cleanCategory(userId, name)
  setSubscriptionCategory(
    userId,
    subscriptionId,
    category ? getOrCreateCategory(userId, category, look) : null
  )
}
