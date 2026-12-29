import { API_VIEWS } from '@/constants/api'
import {
  readChoice,
  readPlace,
  readQuery,
  readTime,
  refuseTogether,
} from '@/lib/api/apiInput'
import { withApiKey } from '@/lib/api/withApiKey'
import { getArticleIds, getSavedIds } from '@/lib/db/articleLists'

export const GET = withApiKey((request, { user }) => {
  const query = readQuery(request, ['view', 'feedId', 'categoryId', 'since'])
  const view = readChoice(query, 'view', API_VIEWS, 'unread')
  if (view === 'saved') {
    refuseTogether(query, 'view=saved', ['feedId', 'categoryId', 'since'])
    return Response.json({ ids: getSavedIds(user.id) })
  }
  const ids = getArticleIds(
    user.id,
    { view, order: 'newest', ...readPlace(query) },
    readTime(query, 'since') ?? 0
  )
  return Response.json({ ids })
})
