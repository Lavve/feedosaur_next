import { APP_VERSION } from '@/constants/version'
import { badRequest, forbidden, readJson, withUser } from '@/lib/api/withUser'
import {
  getAvailableUpdate,
  getUpdateCheckWait,
  saveUpdateSettings,
} from '@/lib/db/appUpdates'
import { checkForAppUpdate } from '@/lib/updates/checkForAppUpdate'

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
  if (getUpdateCheckWait() === 0 && !(await checkForAppUpdate())) {
    return Response.json({ error: 'No answer from GitHub' }, { status: 502 })
  }
  return Response.json({
    hasUpdate: getAvailableUpdate() !== null,
    version: APP_VERSION,
  })
})
