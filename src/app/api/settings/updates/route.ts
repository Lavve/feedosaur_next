import { badRequest, forbidden, readJson, withUser } from '@/lib/api/withUser'
import { saveUpdateSettings } from '@/lib/db/appUpdates'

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
