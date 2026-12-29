import { badRequest, withUser } from '@/lib/api/withUser'
import { getNewArticles } from '@/lib/db/articleLists'
import { countFailedSince } from '@/lib/db/feeds'
import type { FetchOutcome } from '@/types/feeds'

export const GET = withUser((request, user) => {
  const since = Number(request.nextUrl.searchParams.get('since'))
  if (!Number.isSafeInteger(since) || since <= 0) {
    return badRequest()
  }
  const newArticles = getNewArticles(
    user.id,
    { view: 'unread', category: null, subscriptionId: null, order: 'newest' },
    since - 1
  )
  const outcome: FetchOutcome = {
    newArticles: newArticles.length,
    failed: countFailedSince(user.id, since),
  }
  return Response.json(outcome)
})
