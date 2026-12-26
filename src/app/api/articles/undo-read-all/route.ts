import { badRequest, readJson, withUser } from '@/lib/api/withUser'
import { undoReadAll } from '@/lib/db/articleStates'

export const POST = withUser(async (request, user) => {
  const batch = (await readJson(request))?.batch
  if (typeof batch !== 'string') {
    return badRequest()
  }
  undoReadAll(user.id, batch)
  return new Response(null, { status: 204 })
})
