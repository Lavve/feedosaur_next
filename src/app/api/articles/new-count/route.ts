import { badRequest, withUser } from '@/lib/api/withUser'
import { countNewArticles } from '@/lib/db/articleLists'
import { parseArticleQuery } from '@/utils/articleQuery'

export const GET = withUser((request, user) => {
  const params = request.nextUrl.searchParams
  const since = Number(params.get('since'))
  if (!Number.isSafeInteger(since) || since <= 0) {
    return badRequest()
  }
  const query = parseArticleQuery(Object.fromEntries(params))
  return Response.json({ count: countNewArticles(user.id, query, since) })
})
