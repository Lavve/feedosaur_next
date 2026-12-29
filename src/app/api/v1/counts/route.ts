import { withApiKey } from '@/lib/api/withApiKey'
import { getCounts } from '@/lib/db/counts'
import { getSubscriptionGroups } from '@/lib/db/subscriptions'

export const GET = withApiKey((_request, { user }) => {
  const { categories, saved, failingFeeds } = getCounts(user.id)
  const feeds = getSubscriptionGroups(user.id).flatMap(
    ({ subscriptions }) => subscriptions
  )
  return Response.json({
    unread: categories.reduce((sum, { unreadCount }) => sum + unreadCount, 0),
    saved,
    failingFeeds,
    categories: categories.map(({ value, name, unreadCount }) => ({
      id: value === 'none' ? null : value,
      name,
      unread: unreadCount,
    })),
    feeds: feeds.map(({ id, title, unreadCount }) => ({
      id,
      title,
      unread: unreadCount,
    })),
  })
})
