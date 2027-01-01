import { setImmediate as nextTurn } from 'node:timers/promises'
import { FEED_NAME_MAX_LENGTH } from '@/constants/feeds'
import { SITE_RETRY_INTERVAL_MS } from '@/constants/suggestions'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import {
  areSuggestionsDue,
  countLinks,
  getFeedIds,
  getSitesToCheck,
  saveCheckedSite,
  saveSuggestions,
  saveSuggestionsTime,
} from '@/lib/db/feedSuggestions'
import { discoverFeeds } from '@/lib/feeds/discoverFeeds'
import { toFeedError } from '@/lib/feeds/errors'
import { truncate } from '@/utils/text'

const checkSite = async (host: string) => {
  try {
    const feed = (await discoverFeeds(host)).find(
      ({ articleCount }) => articleCount > 0
    )
    saveCheckedSite(
      host,
      feed
        ? { url: feed.url, title: truncate(feed.title, FEED_NAME_MAX_LENGTH) }
        : null
    )
  } catch (error) {
    const { code } = toFeedError(error)
    saveCheckedSite(
      host,
      null,
      code === 'no_feed' ? undefined : SITE_RETRY_INTERVAL_MS
    )
  }
}

export const findSuggestionsIfDue = async (signal: AbortSignal) => {
  if (!isFeatureOn('feedSuggestions') || !areSuggestionsDue()) {
    return
  }
  // Set first, so that an error does not repeat every few seconds
  saveSuggestionsTime()
  const links = new Map<number, Map<string, number>>()
  for (const feedId of getFeedIds()) {
    if (signal.aborted) {
      return
    }
    links.set(feedId, countLinks(feedId))
    await nextTurn()
  }
  transaction(() => saveSuggestions(links))
  for (const host of getSitesToCheck()) {
    if (signal.aborted || !isFeatureOn('feedSuggestions')) {
      return
    }
    await checkSite(host)
  }
}
