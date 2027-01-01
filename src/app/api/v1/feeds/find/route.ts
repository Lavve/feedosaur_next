import { API_MAX_URL_LENGTH } from '@/constants/api'
import { readBody, readText } from '@/lib/api/apiInput'
import { limitFetches } from '@/lib/api/requestLimiter'
import { toFeedFailure } from '@/lib/api/toFeedFailure'
import { withApiKey } from '@/lib/api/withApiKey'
import { findFeeds } from '@/lib/feeds/manageFeeds'

export const POST = withApiKey(async (request, { user, key }) => {
  const body = await readBody(request, ['url'])
  const address = readText(body, 'url', API_MAX_URL_LENGTH).trim()
  limitFetches(key.id)
  const found = await findFeeds(user.id, address).catch(error => {
    throw toFeedFailure(error)
  })
  return Response.json({
    feeds: found.map(feed => ({
      url: feed.url,
      title: feed.title,
      latestTitles: feed.latestArticles.map(({ title }) => title),
      articleCount: feed.articleCount,
      isAdded: feed.isSubscribed,
    })),
  })
})
