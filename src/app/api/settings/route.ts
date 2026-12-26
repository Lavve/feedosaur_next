import { badRequest, readJson, withUser } from '@/lib/api/withUser'
import { saveUserSettings } from '@/lib/db/userSettings'
import { parseUserSettings } from '@/utils/userSettings'

/** Takes only the settings that should change. */
export const PATCH = withUser(async (request, user) => {
  const body = await readJson(request)
  const changes = body && parseUserSettings(body)
  if (!changes) {
    return badRequest()
  }
  saveUserSettings(user.id, changes)
  return new Response(null, { status: 204 })
})
