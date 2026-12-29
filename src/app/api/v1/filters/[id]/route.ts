import { readBody, readBoolean, readPathId } from '@/lib/api/apiInput'
import { FILTER_FIELD_NAMES, readFilter } from '@/lib/api/filterInput'
import { getExistingFilter, toPublicFilter } from '@/lib/api/publicFilter'
import { limitScans } from '@/lib/api/requestLimiter'
import { withApiKey } from '@/lib/api/withApiKey'
import { transaction } from '@/lib/db/client'
import { changeFilter, deleteFilter, setFilterEnabled } from '@/lib/db/filters'

type Params = { id: string }

export const GET = withApiKey<Params>((_request, { user }, params) =>
  Response.json(
    toPublicFilter(getExistingFilter(user.id, readPathId(params.id)))
  )
)

export const PATCH = withApiKey<Params>(
  async (request, { user, key }, params) => {
    const id = readPathId(params.id)
    const body = await readBody(request, [...FILTER_FIELD_NAMES, 'isEnabled'])
    transaction(() => {
      const filter = getExistingFilter(user.id, id)
      const isEnabled = readBoolean(body, 'isEnabled') ?? filter.isEnabled
      if (FILTER_FIELD_NAMES.some(name => body[name] !== undefined)) {
        const draft = readFilter(body, user.id, filter)
        if (isEnabled) {
          limitScans(key.id)
        }
        changeFilter(user.id, filter, draft, isEnabled)
      } else if (isEnabled !== filter.isEnabled) {
        if (isEnabled) {
          limitScans(key.id)
        }
        setFilterEnabled(user.id, filter, isEnabled)
      }
    })
    return Response.json(toPublicFilter(getExistingFilter(user.id, id)))
  }
)

export const DELETE = withApiKey<Params>((_request, { user }, params) => {
  const { id } = getExistingFilter(user.id, readPathId(params.id))
  deleteFilter(user.id, id)
  return new Response(null, { status: 204 })
})
