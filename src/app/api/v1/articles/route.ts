import {
  API_ARTICLES_PER_PAGE,
  API_MAX_ARTICLES_PER_PAGE,
  API_VIEWS,
} from '@/constants/api'
import { MAX_READ_IDS, MAX_SEARCH_LENGTH } from '@/constants/articles'
import { ApiFailure } from '@/lib/api/ApiFailure'
import {
  readBody,
  readBoolean,
  readChoice,
  readIds,
  readNumber,
  readPlace,
  readQuery,
  readText,
  refuseTogether,
} from '@/lib/api/apiInput'
import { toPublicArticles } from '@/lib/api/publicArticle'
import { withApiKey } from '@/lib/api/withApiKey'
import { getArticlePage, getArticlesById } from '@/lib/db/articleLists'
import { changeArticles } from '@/lib/db/articleStates'
import { transaction } from '@/lib/db/client'
import type { ArticleQuery } from '@/types/articles'
import { parseCursor } from '@/utils/articleCursor'

const PLACE = ['feedId', 'categoryId']

const getView = (query: Record<string, unknown>): ArticleQuery['view'] => {
  if (query.search !== undefined) {
    refuseTogether(query, 'search', ['view', ...PLACE])
    return 'search'
  }
  const view = readChoice(query, 'view', API_VIEWS, 'unread')
  if (view === 'saved') {
    refuseTogether(query, 'view=saved', PLACE)
  }
  return view
}

export const GET = withApiKey((request, { user }) => {
  const query = readQuery(request, [
    'view',
    ...PLACE,
    'search',
    'ids',
    'order',
    'limit',
    'cursor',
    'include',
  ])
  const hasContent =
    query.include !== undefined &&
    readChoice(query, 'include', ['content'], 'content') === 'content'
  if (query.ids !== undefined) {
    refuseTogether(query, 'ids', [
      'view',
      ...PLACE,
      'search',
      'order',
      'limit',
      'cursor',
    ])
    const ids = readIds(query.ids, API_MAX_ARTICLES_PER_PAGE)
    const articles = getArticlesById(user.id, ids)
    return Response.json({
      articles: toPublicArticles(user.id, articles, hasContent),
      nextCursor: null,
    })
  }

  const cursor = query.cursor === undefined ? null : String(query.cursor)
  if (cursor !== null && !parseCursor(cursor)) {
    throw new ApiFailure(
      'invalid_request',
      'cursor must be the nextCursor of an earlier answer'
    )
  }
  const page = getArticlePage(
    user.id,
    {
      view: getView(query),
      ...readPlace(query),
      order: readChoice(query, 'order', ['newest', 'oldest'], 'newest'),
      search:
        query.search === undefined
          ? undefined
          : readText(query, 'search', MAX_SEARCH_LENGTH),
    },
    cursor,
    readNumber(query, 'limit', {
      min: 1,
      max: API_MAX_ARTICLES_PER_PAGE,
      standard: API_ARTICLES_PER_PAGE,
    })
  )
  return Response.json({
    articles: toPublicArticles(user.id, page.articles, hasContent),
    nextCursor: page.hasMore ? page.endCursor : null,
  })
})

export const PATCH = withApiKey(async (request, { user }) => {
  const body = await readBody(request, ['ids', 'isRead', 'isSaved'])
  const ids = readIds(body.ids, MAX_READ_IDS)
  const change = {
    isRead: readBoolean(body, 'isRead'),
    isSaved: readBoolean(body, 'isSaved'),
  }
  return Response.json({
    count: transaction(() => changeArticles(user.id, ids, change)),
  })
})
