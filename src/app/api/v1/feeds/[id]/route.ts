import { API_MAX_URL_LENGTH } from '@/constants/api'
import { ApiFailure } from '@/lib/api/ApiFailure'
import { readBody, readBoolean, readPathId, readText } from '@/lib/api/apiInput'
import {
  readCategoryName,
  readFullArticles,
  readInterval,
  readSite,
  readTitle,
} from '@/lib/api/feedInput'
import { getPublicFeed } from '@/lib/api/publicFeed'
import { limitFetches } from '@/lib/api/requestLimiter'
import { toFeedFailure } from '@/lib/api/toFeedFailure'
import { withApiKey } from '@/lib/api/withApiKey'
import { transaction } from '@/lib/db/client'
import {
  getSubscribedFeed,
  getSubscriptionDetails,
  removeSubscription,
  setSubscriptionPaused,
} from '@/lib/db/subscriptions'
import { changeFeed } from '@/lib/feeds/manageFeeds'
import { hideCredentials } from '@/utils/urls'

type Params = { id: string }

export const GET = withApiKey<Params>((_request, { user }, params) =>
  Response.json(getPublicFeed(user.id, readPathId(params.id)))
)

export const PATCH = withApiKey<Params>(
  async (request, { user, key }, params) => {
    const id = readPathId(params.id)
    const body = await readBody(request, [
      'url',
      'title',
      'siteUrl',
      'categoryId',
      'intervalMinutes',
      'hasFullArticles',
      'isPaused',
    ])
    const feed = getSubscribedFeed(user.id, id)
    if (!feed) {
      throw new ApiFailure('not_found')
    }
    const customTitle = readTitle(body)
    const customSiteUrl = readSite(body)
    const category = readCategoryName(body, user.id)
    const intervalMinutes = readInterval(body)
    const hasFullArticles = readFullArticles(body)
    const isPaused = readBoolean(body, 'isPaused')
    const url =
      body.url === undefined
        ? null
        : readText(body, 'url', API_MAX_URL_LENGTH).trim()
    // A password in the address is never shown, and must not be lost when the
    // same address is sent back
    const address = url === hideCredentials(feed.url) ? null : url
    if (address !== null) {
      limitFetches(key.id)
    }

    const result = await changeFeed(user.id, id, address, () => {
      const current = getSubscriptionDetails(user.id, id)
      if (!current) {
        throw new ApiFailure('not_found')
      }
      const keep = <T>(value: T | undefined, kept: T) =>
        value === undefined ? kept : value
      return {
        customTitle: keep(customTitle, current.customTitle),
        customSiteUrl: keep(customSiteUrl, current.customSiteUrl),
        category: keep(category, current.category),
        intervalMinutes: keep(intervalMinutes, current.intervalMinutes),
        readAfterDays: current.readAfterDays,
        hasFullArticles: hasFullArticles ?? null,
      }
    }).catch(error => {
      throw error instanceof ApiFailure ? error : toFeedFailure(error)
    })
    if (result === 'notFound') {
      throw new ApiFailure('not_found')
    }
    if (result === 'severalFeeds') {
      throw new ApiFailure('several_feeds')
    }
    if (result === 'alreadyAdded') {
      throw new ApiFailure('already_exists', 'The user already has this feed')
    }
    if (isPaused !== undefined) {
      transaction(() => setSubscriptionPaused(user.id, id, isPaused))
    }
    return Response.json(getPublicFeed(user.id, id))
  }
)

export const DELETE = withApiKey<Params>((_request, { user }, params) => {
  const id = readPathId(params.id)
  if (!getSubscribedFeed(user.id, id)) {
    throw new ApiFailure('not_found')
  }
  transaction(() => removeSubscription(user.id, id))
  return new Response(null, { status: 204 })
})
