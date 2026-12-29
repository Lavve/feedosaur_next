import { readBody, readPlace, readTime } from '@/lib/api/apiInput'
import { withApiKey } from '@/lib/api/withApiKey'
import { readAll } from '@/lib/db/articleStates'

export const POST = withApiKey(async (request, { user }) => {
  const body = await readBody(request, ['feedId', 'categoryId', 'before'])
  const { batch, count } = readAll(
    user.id,
    { view: 'unread', order: 'newest', ...readPlace(body) },
    readTime(body, 'before') ?? Date.now(),
    []
  )
  return Response.json({ batch, count })
})
