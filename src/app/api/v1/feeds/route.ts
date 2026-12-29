import { API_MAX_URL_LENGTH } from '@/constants/api'
import { ApiFailure } from '@/lib/api/ApiFailure'
import { readBody, readText } from '@/lib/api/apiInput'
import {
  readCategoryName,
  readFullArticles,
  readTitle,
} from '@/lib/api/feedInput'
import { getPublicFeed, getPublicFeeds } from '@/lib/api/publicFeed'
import { limitFetches } from '@/lib/api/requestLimiter'
import { toFeedFailure } from '@/lib/api/toFeedFailure'
import { withApiKey } from '@/lib/api/withApiKey'
import { addFeed, findFeeds } from '@/lib/feeds/manageFeeds'

export const GET = withApiKey((_request, { user }) =>
  Response.json({ feeds: getPublicFeeds(user.id) })
)

export const POST = withApiKey(async (request, { user, key }) => {
  const body = await readBody(request, [
    'url',
    'title',
    'categoryId',
    'hasFullArticles',
  ])
  const address = readText(body, 'url', API_MAX_URL_LENGTH).trim()
  const draft = {
    customTitle: readTitle(body) ?? null,
    category: readCategoryName(body, user.id) ?? null,
    hasFullArticles: readFullArticles(body) ?? false,
  }
  limitFetches(key.id)
  const found = await findFeeds(user.id, address).catch(error => {
    throw toFeedFailure(error)
  })
  if (found.length !== 1) {
    throw new ApiFailure('several_feeds')
  }
  const id = await addFeed(user.id, { ...draft, url: found[0].url })
  if (id === null) {
    throw new ApiFailure('already_exists', 'The user already has this feed')
  }
  return Response.json(getPublicFeed(user.id, id), { status: 201 })
})
