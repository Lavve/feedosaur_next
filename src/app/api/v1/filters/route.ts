import { readBody } from '@/lib/api/apiInput'
import {
  FILTER_FIELD_NAMES,
  NEW_FILTER,
  readFilter,
} from '@/lib/api/filterInput'
import { getExistingFilter, toPublicFilter } from '@/lib/api/publicFilter'
import { limitScans } from '@/lib/api/requestLimiter'
import { withApiKey } from '@/lib/api/withApiKey'
import { transaction } from '@/lib/db/client'
import { createFilter, getFilters } from '@/lib/db/filters'

export const GET = withApiKey((_request, { user }) =>
  Response.json({ filters: getFilters(user.id).map(toPublicFilter) })
)

export const POST = withApiKey(async (request, { user, key }) => {
  const body = await readBody(request, FILTER_FIELD_NAMES)
  const draft = readFilter(body, user.id, NEW_FILTER)
  limitScans(key.id)
  const { id } = transaction(() => createFilter(user.id, draft))
  return Response.json(toPublicFilter(getExistingFilter(user.id, id)), {
    status: 201,
  })
})
