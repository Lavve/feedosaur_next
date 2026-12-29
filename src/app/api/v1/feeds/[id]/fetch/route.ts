import { ApiFailure } from '@/lib/api/ApiFailure'
import { readPathId } from '@/lib/api/apiInput'
import { limitFetches } from '@/lib/api/requestLimiter'
import { toFeedFailure } from '@/lib/api/toFeedFailure'
import { withApiKey } from '@/lib/api/withApiKey'
import { getSubscribedFeed } from '@/lib/db/subscriptions'
import { refreshFeed } from '@/lib/feeds/refreshFeed'

export const POST = withApiKey<{ id: string }>(
  async (_request, { user, key }, params) => {
    const feed = getSubscribedFeed(user.id, readPathId(params.id))
    if (!feed) {
      throw new ApiFailure('not_found')
    }
    limitFetches(key.id)
    const { newArticles, changedArticles } = await refreshFeed(feed).catch(
      error => {
        throw toFeedFailure(error)
      }
    )
    return Response.json({ newArticles, changedArticles })
  }
)
