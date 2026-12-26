import { badRequest, notFound, readJson, withUser } from '@/lib/api/withUser'
import { transaction } from '@/lib/db/client'
import { getFilter, setFilterEnabled } from '@/lib/db/filters'

/** Turns a filter on or off. */
export const PATCH = withUser<{ id: string }>(async (request, user, params) => {
  const body = await readJson(request)
  if (typeof body?.isEnabled !== 'boolean') {
    return badRequest()
  }
  const { isEnabled } = body
  const filter = getFilter(user.id, Number(params.id))
  if (!filter) {
    return notFound()
  }
  transaction(() => setFilterEnabled(user.id, filter, isEnabled))
  return new Response(null, { status: 204 })
})
