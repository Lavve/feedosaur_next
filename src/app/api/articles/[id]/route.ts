import { badRequest, notFound, readJson, withUser } from '@/lib/api/withUser'
import { canAccessArticle, setRead, setSaved } from '@/lib/db/articleStates'
import { transaction } from '@/lib/db/client'

export const PATCH = withUser<{ id: string }>(async (request, user, params) => {
  const id = Number(params.id)
  const body = await readJson(request)
  if (!Number.isSafeInteger(id) || !body) {
    return badRequest()
  }
  if (!canAccessArticle(user.id, id)) {
    return notFound()
  }
  const { isRead, isSaved } = body
  transaction(() => {
    if (typeof isRead === 'boolean') {
      setRead(user.id, id, isRead)
    }
    if (typeof isSaved === 'boolean') {
      setSaved(user.id, id, isSaved)
    }
  })
  return new Response(null, { status: 204 })
})
