import { withApiKey } from '@/lib/api/withApiKey'
import { isWorkerRunning } from '@/lib/db/appSettings'
import { countPendingFeeds, requestFetch } from '@/lib/db/feeds'

const createStatus = (userId: number) =>
  Response.json({
    pending: countPendingFeeds(userId),
    isWorkerRunning: isWorkerRunning(),
  })

export const GET = withApiKey((_request, { user }) => createStatus(user.id))

export const POST = withApiKey((_request, { user }) => {
  requestFetch(user.id)
  return createStatus(user.id)
})
