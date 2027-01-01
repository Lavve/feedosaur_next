import { FEED_NAME_MAX_LENGTH } from '@/constants/feeds'
import { saveArticles } from '@/lib/db/articles'
import { transaction } from '@/lib/db/client'
import { saveFeedError, saveFeedSuccess } from '@/lib/db/feeds'
import { countFetch } from '@/lib/db/fetchCounts'
import { requestPluginRun } from '@/lib/db/plugins'
import { toFeedError } from '@/lib/feeds/errors'
import { fetchFeed } from '@/lib/feeds/fetchFeed'
import { parseFeed } from '@/lib/feeds/parseFeed'
import { createArticles } from '@/lib/feeds/pipeline'
import type { FeedToFetch, RefreshResult } from '@/types/feeds'
import { truncate } from '@/utils/text'
import { resolveUrl } from '@/utils/urls'

const fetchAndSave = async (feed: FeedToFetch): Promise<RefreshResult> => {
  const result = await fetchFeed(feed.url, feed)
  if (result.status === 'unchanged') {
    saveFeedSuccess(feed.id, null)
    return { newArticles: 0, changedArticles: 0, unchanged: true }
  }
  const parsed = parseFeed(result.body)
  const articles = createArticles(parsed, result.finalUrl)
  return transaction(() => {
    const saved = saveArticles(feed.id, articles)
    if (saved.newArticles > 0 || saved.changedArticles > 0) {
      requestPluginRun()
    }
    saveFeedSuccess(feed.id, {
      title: parsed.title && truncate(parsed.title, FEED_NAME_MAX_LENGTH),
      language: parsed.language,
      siteUrl: resolveUrl(parsed.siteUrl, result.finalUrl),
      iconUrl: resolveUrl(parsed.iconUrl, result.finalUrl),
      etag: result.etag,
      lastModified: result.lastModified,
    })
    return { ...saved, unchanged: false }
  })
}

export const refreshFeed = async (feed: FeedToFetch) => {
  try {
    const result = await fetchAndSave(feed)
    countFetch(result.newArticles > 0 ? 'new' : 'nothingNew')
    return result
  } catch (cause) {
    const error = toFeedError(cause)
    if (error.code === 'unknown') {
      console.error(`Unexpected error for ${feed.url}`, cause)
    }
    saveFeedError(feed.id, feed.errorCount + 1, error)
    countFetch('failed')
    throw error
  }
}
