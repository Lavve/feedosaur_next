import { APP_VERSION } from '@/constants/version'
import { badRequest, forbidden, readJson, withUser } from '@/lib/api/withUser'
import {
  getAvailableUpdate,
  getUpdateCheckWait,
  saveUpdateSettings,
} from '@/lib/db/appUpdates'
import { checkForAppUpdate } from '@/lib/updates/checkForAppUpdate'
import type { UpdateCheckResult } from '@/types/updates'

export const PATCH = withUser(async (request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const { isAutomatic } = (await readJson(request)) ?? {}
  if (typeof isAutomatic !== 'boolean') {
    return badRequest()
  }
  saveUpdateSettings({ isAutomatic })
  return new Response(null, { status: 204 })
})

export const POST = withUser(async (_request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const failure = getUpdateCheckWait() === 0 ? await checkForAppUpdate() : null
  return Response.json({
    hasUpdate: getAvailableUpdate() !== null,
    version: APP_VERSION,
    failure,
  } satisfies UpdateCheckResult)
})
