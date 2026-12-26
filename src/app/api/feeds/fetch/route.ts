import { withUser } from '@/lib/api/withUser'
import { isWorkerRunning } from '@/lib/db/appSettings'
import { countPendingFeeds, requestFetch } from '@/lib/db/feeds'
import type { FetchStatus } from '@/types/feeds'

const getStatus = (userId: number): FetchStatus => ({
  pending: countPendingFeeds(userId),
  isWorkerRunning: isWorkerRunning(),
})

/** Asks the worker to fetch all of the user's feeds now. */
export const POST = withUser((_request, user) => {
  requestFetch(user.id)
  return Response.json(getStatus(user.id))
})

export const GET = withUser((_request, user) =>
  Response.json(getStatus(user.id))
)
