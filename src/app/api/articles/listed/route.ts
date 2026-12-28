import { withUser } from '@/lib/api/withUser'
import { getListedArticles } from '@/lib/db/articleLists'
import { parseArticleQuery, parseIds } from '@/utils/articleQuery'

export const GET = withUser((request, user) => {
  const params = request.nextUrl.searchParams
  return Response.json(
    getListedArticles(
      user.id,
      parseArticleQuery(Object.fromEntries(params)),
      parseIds(params.get('ids') ?? '')
    )
  )
})
