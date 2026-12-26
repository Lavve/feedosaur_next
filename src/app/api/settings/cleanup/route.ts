import { badRequest, forbidden, readJson, withUser } from '@/lib/api/withUser'
import { saveCleanupSettings } from '@/lib/db/cleanup'
import { parseCleanupSettings } from '@/utils/cleanupSettings'

/** Takes only the settings that should change. */
export const PATCH = withUser(async (request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const body = await readJson(request)
  const changes = body && parseCleanupSettings(body)
  if (!changes) {
    return badRequest()
  }
  saveCleanupSettings(changes)
  return new Response(null, { status: 204 })
})
