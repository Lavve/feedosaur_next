import { withUser } from '@/lib/api/withUser'
import { getArticleContents } from '@/lib/db/articleLists'
import { parseIds } from '@/utils/articleQuery'

export const GET = withUser((request, user) => {
  const ids = parseIds(request.nextUrl.searchParams.get('ids') ?? '')
  return Response.json(getArticleContents(user.id, ids))
})
