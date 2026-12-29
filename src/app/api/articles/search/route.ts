import { withUser } from '@/lib/api/withUser'
import { findArticles } from '@/lib/db/articleLists'
import { parseArticleQuery } from '@/utils/articleQuery'

export const GET = withUser((request, user) => {
  const { searchParams } = request.nextUrl
  const { search } = parseArticleQuery(Object.fromEntries(searchParams))
  return Response.json(findArticles(user.id, search ?? ''))
})
