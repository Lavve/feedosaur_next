import { ICONS_PER_BATCH } from '@/constants/icons'
import { getFeedsWithoutIcon, saveFeedIcon } from '@/lib/db/feedIcons'
import { type FeedToIllustrate, fetchIcon } from '@/lib/icons/fetchIcon'

const refreshIcon = async (feed: FeedToIllustrate) =>
  saveFeedIcon(feed.id, await fetchIcon(feed).catch(() => null))

export const refreshIcons = async (signal: AbortSignal) => {
  let feeds = getFeedsWithoutIcon(ICONS_PER_BATCH)
  while (feeds.length > 0 && !signal.aborted) {
    await Promise.all(feeds.map(refreshIcon))
    feeds = getFeedsWithoutIcon(ICONS_PER_BATCH)
  }
}
