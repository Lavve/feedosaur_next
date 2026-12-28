import { MAX_ITEMS_IN_DATA } from '@/constants/notifications'
import { ROUTES } from '@/constants/routes'
import { FORMATS } from '@/lib/notifications/formats'
import { listItems } from '@/lib/notifications/listItems'
import { getSentFeedError } from '@/lib/notifications/texts'
import type { Describe, FeedDetails } from '@/types/notifications'

export const describeFeeds: Describe<FeedDetails> = (
  { feeds },
  { kind, locale }
) => {
  const { clean } = FORMATS[kind]
  const getReason = (code: string | null) =>
    clean(getSentFeedError(locale, code))
  const [first] = feeds
  return {
    itemCount: feeds.length,
    getValues: shownCount => ({
      count: String(feeds.length),
      feeds: listItems(
        feeds,
        shownCount,
        locale,
        ({ title, errorCode }) => `• ${clean(title)}: ${getReason(errorCode)}`
      ),
      feed: clean(first.title),
      feedurl: first.url,
      error: getReason(first.errorCode),
    }),
    link: ROUTES.feeds,
    data: {
      count: feeds.length,
      feeds: feeds
        .slice(0, MAX_ITEMS_IN_DATA)
        .map(({ title, url, errorCode }) => ({ title, url, error: errorCode })),
    },
  }
}
