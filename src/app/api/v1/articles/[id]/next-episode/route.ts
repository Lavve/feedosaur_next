import { ApiFailure } from '@/lib/api/ApiFailure'
import { readPathId } from '@/lib/api/apiInput'
import { toPublicArticles } from '@/lib/api/publicArticle'
import { withApiKey } from '@/lib/api/withApiKey'
import { getArticlesById } from '@/lib/db/articleLists'
import { canAccessArticle } from '@/lib/db/articleStates'
import { getNextEpisode } from '@/lib/db/nextEpisode'

export const GET = withApiKey<{ id: string }>((_request, { user }, params) => {
  const id = readPathId(params.id)
  if (!canAccessArticle(user.id, id)) {
    throw new ApiFailure('not_found')
  }
  const track = getNextEpisode(user.id, id)
  const articles = track ? getArticlesById(user.id, [track.articleId]) : []
  const [article = null] = toPublicArticles(user.id, articles, true)
  return Response.json({ article })
})
