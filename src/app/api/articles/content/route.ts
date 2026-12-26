import { MAX_CONTENT_IDS } from '@/constants/articles'
import { withUser } from '@/lib/api/withUser'
import { getArticleContents } from '@/lib/db/articleLists'

export const GET = withUser((request, user) => {
  const ids = (request.nextUrl.searchParams.get('ids') ?? '')
    .split(',')
    .map(Number)
    .filter(id => Number.isSafeInteger(id) && id > 0)
    .slice(0, MAX_CONTENT_IDS)
  return Response.json(getArticleContents(user.id, ids))
})
