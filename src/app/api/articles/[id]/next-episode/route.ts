import { badRequest, withUser } from '@/lib/api/withUser'
import { getNextEpisode } from '@/lib/db/nextEpisode'

export const GET = withUser<{ id: string }>((_request, user, params) => {
  const id = Number(params.id)
  if (!Number.isSafeInteger(id)) {
    return badRequest()
  }
  return Response.json({ track: getNextEpisode(user.id, id) })
})
