import { MAX_READ_IDS } from '@/constants/articles'
import { badRequest, readJson, withUser } from '@/lib/api/withUser'
import { canAccessArticle, setRead } from '@/lib/db/articleStates'
import { transaction } from '@/lib/db/client'

export const POST = withUser(async (request, user) => {
  const ids = (await readJson(request))?.ids
  if (
    !Array.isArray(ids) ||
    ids.length > MAX_READ_IDS ||
    !ids.every(Number.isSafeInteger)
  ) {
    return badRequest()
  }
  transaction(() => {
    for (const id of ids) {
      if (canAccessArticle(user.id, id)) {
        setRead(user.id, id, true)
      }
    }
  })
  return new Response(null, { status: 204 })
})
