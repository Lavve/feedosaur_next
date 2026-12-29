import { badRequest, notFound, withUser } from '@/lib/api/withUser'
import { getFeedIcon } from '@/lib/db/feedIcons'
import { createIconResponse } from '@/lib/feeds/createIconResponse'

export const GET = withUser<{ id: string }>((_request, user, params) => {
  const id = Number(params.id)
  if (!Number.isSafeInteger(id)) {
    return badRequest()
  }
  const icon = getFeedIcon(user.id, id)
  return icon ? createIconResponse(icon) : notFound()
})
