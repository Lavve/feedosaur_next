import { readBody } from '@/lib/api/apiInput'
import {
  FILTER_FIELD_NAMES,
  NEW_FILTER,
  readFilter,
} from '@/lib/api/filterInput'
import { limitScans } from '@/lib/api/requestLimiter'
import { withApiKey } from '@/lib/api/withApiKey'
import { previewFilter } from '@/lib/db/filterMatches'

export const POST = withApiKey(async (request, { user, key }) => {
  const body = await readBody(request, FILTER_FIELD_NAMES)
  const draft = readFilter(body, user.id, NEW_FILTER)
  limitScans(key.id)
  const { count, total, latest } = previewFilter(user.id, draft)
  return Response.json({
    count,
    total,
    latest: latest.map(({ id, title, feedTitle }) => ({
      id,
      title,
      feedTitle,
    })),
  })
})
