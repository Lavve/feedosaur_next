import { ApiFailure } from '@/lib/api/ApiFailure'
import { readPathId } from '@/lib/api/apiInput'
import { withApiKey } from '@/lib/api/withApiKey'
import { getFeedIcon } from '@/lib/db/feedIcons'
import { getSubscribedFeed } from '@/lib/db/subscriptions'
import { createIconResponse } from '@/lib/feeds/createIconResponse'

export const GET = withApiKey<{ id: string }>((_request, { user }, params) => {
  const feed = getSubscribedFeed(user.id, readPathId(params.id))
  const icon = feed && getFeedIcon(user.id, feed.id)
  if (!icon) {
    throw new ApiFailure('not_found')
  }
  return createIconResponse(icon)
})
