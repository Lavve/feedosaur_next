import { badRequest, forbidden, readJson, withUser } from '@/lib/api/withUser'
import { transaction } from '@/lib/db/client'
import { saveFeatures } from '@/lib/db/features'
import { parseFeatures } from '@/utils/parseFeatures'

export const PATCH = withUser(async (request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const body = await readJson(request)
  const changes = body && parseFeatures(body)
  if (!changes) {
    return badRequest()
  }
  transaction(() => saveFeatures(changes))
  return new Response(null, { status: 204 })
})
