import { withUser } from '@/lib/api/withUser'
import { getArticlePage } from '@/lib/db/articleLists'
import { parseArticleQuery } from '@/utils/articleQuery'

export const GET = withUser((request, user) => {
  const params = request.nextUrl.searchParams
  return Response.json(
    getArticlePage(
      user.id,
      parseArticleQuery(Object.fromEntries(params)),
      params.get('cursor')
    )
  )
})
