import { badRequest, forbidden, withUser } from '@/lib/api/withUser'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import {
  canUpdateNow,
  getUpdateProgress,
  getUpdateStatus,
  requestUpdate,
} from '@/lib/updates/updateNow'

const answer = () => Response.json(getUpdateStatus())

export const GET = withUser((_request, user) =>
  user.role === 'admin' ? answer() : forbidden()
)

export const POST = withUser((_request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  if (!canUpdateNow() || getAvailableUpdate() === null) {
    return badRequest()
  }
  if (getUpdateProgress() !== 'running') {
    requestUpdate()
  }
  return answer()
})
