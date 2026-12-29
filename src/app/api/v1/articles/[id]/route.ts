import { ApiFailure } from '@/lib/api/ApiFailure'
import { readBody, readBoolean, readPathId } from '@/lib/api/apiInput'
import { toPublicArticles } from '@/lib/api/publicArticle'
import { withApiKey } from '@/lib/api/withApiKey'
import { getArticlesById } from '@/lib/db/articleLists'
import { changeArticles } from '@/lib/db/articleStates'
import { transaction } from '@/lib/db/client'

type Params = { id: string }

export const GET = withApiKey<Params>((_request, { user }, params) => {
  const articles = getArticlesById(user.id, [readPathId(params.id)])
  if (articles.length === 0) {
    throw new ApiFailure('not_found')
  }
  const [article] = toPublicArticles(user.id, articles, true)
  return Response.json(article)
})

export const PATCH = withApiKey<Params>(async (request, { user }, params) => {
  const id = readPathId(params.id)
  const body = await readBody(request, ['isRead', 'isSaved'])
  const change = {
    isRead: readBoolean(body, 'isRead'),
    isSaved: readBoolean(body, 'isSaved'),
  }
  if (transaction(() => changeArticles(user.id, [id], change)) === 0) {
    throw new ApiFailure('not_found')
  }
  return new Response(null, { status: 204 })
})
