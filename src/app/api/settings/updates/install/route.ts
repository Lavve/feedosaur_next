import { APP_VERSION } from '@/constants/version'
import { badRequest, forbidden, withUser } from '@/lib/api/withUser'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import {
  canUpdateNow,
  getUpdateProgress,
  requestUpdate,
} from '@/lib/updates/updateNow'
import type { UpdateStatus } from '@/types/updates'

const answer = () =>
  Response.json({
    version: APP_VERSION,
    progress: getUpdateProgress(),
  } satisfies UpdateStatus)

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
