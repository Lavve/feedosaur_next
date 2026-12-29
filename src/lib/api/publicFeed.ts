import { ApiFailure } from '@/lib/api/ApiFailure'
import {
  getSubscriptionDetails,
  getSubscriptionGroups,
} from '@/lib/db/subscriptions'

const toTime = (time: number | null) =>
  time === null ? null : new Date(time).toISOString()

export const getPublicFeeds = (userId: number, onlyId?: number) =>
  getSubscriptionGroups(userId).flatMap(({ category, subscriptions }) =>
    subscriptions
      .filter(({ id }) => onlyId === undefined || id === onlyId)
      .map(feed => {
        const details = getSubscriptionDetails(userId, feed.id)
        return {
          id: feed.id,
          title: feed.title,
          customTitle: details?.customTitle ?? null,
          url: feed.feedUrl,
          siteUrl: feed.siteUrl,
          categoryId: category === 'none' ? null : category,
          intervalMinutes: details?.intervalMinutes ?? null,
          hasFullArticles: details?.fullArticles?.isOn ?? false,
          isPaused: details?.isPaused ?? false,
          status: feed.status,
          errorCode: feed.errorCode,
          failingSince: toTime(feed.failingSince),
          lastArticleAt: toTime(feed.lastArticleAt),
          unread: feed.unreadCount,
          hasIcon: feed.icon !== null,
        }
      })
  )

export const getPublicFeed = (userId: number, id: number) => {
  const [feed] = getPublicFeeds(userId, id)
  if (!feed) {
    throw new ApiFailure('not_found')
  }
  return feed
}
