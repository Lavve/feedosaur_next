import { withUser } from '@/lib/api/withUser'
import { isWorkerRunning } from '@/lib/db/appSettings'
import { countPendingFeeds, requestFetch } from '@/lib/db/feeds'
import type { FetchStatus } from '@/types/feeds'

const getStatus = (userId: number): FetchStatus => ({
  pending: countPendingFeeds(userId),
  isWorkerRunning: isWorkerRunning(),
})

export const POST = withUser((_request, user) => {
  const startedAt = Date.now()
  requestFetch(user.id)
  return Response.json({ ...getStatus(user.id), startedAt })
})

export const GET = withUser((_request, user) =>
  Response.json(getStatus(user.id))
)
