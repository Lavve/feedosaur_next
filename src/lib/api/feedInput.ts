import { API_MAX_URL_LENGTH } from '@/constants/api'
import {
  FEED_NAME_MAX_LENGTH,
  FETCH_INTERVALS_MINUTES,
} from '@/constants/feeds'
import { ApiFailure } from '@/lib/api/ApiFailure'
import {
  type Input,
  readBoolean,
  readId,
  readOrNull,
  readText,
} from '@/lib/api/apiInput'
import { getCategory } from '@/lib/db/categories'
import { isPluginEnabled } from '@/lib/db/plugins'
import { parseSite } from '@/utils/feedSite'

export const readTitle = (input: Input) =>
  readOrNull(input, 'title', () =>
    readText(input, 'title', FEED_NAME_MAX_LENGTH)
  )

/** The name, which is what the rest of the app wants. */
export const readCategoryName = (input: Input, userId: number) =>
  readOrNull(input, 'categoryId', () => {
    const category = getCategory(userId, readId(input, 'categoryId') ?? 0)
    if (!category) {
      throw new ApiFailure('invalid_request', 'categoryId does not exist')
    }
    return category.name
  })

export const readFullArticles = (input: Input) => {
  const isOn = readBoolean(input, 'hasFullArticles')
  if (isOn && !isPluginEnabled('full-articles')) {
    throw new ApiFailure(
      'invalid_request',
      'hasFullArticles needs a plugin that an administrator has not turned on'
    )
  }
  return isOn
}

export const readSite = (input: Input) =>
  readOrNull(input, 'siteUrl', () => {
    const site = parseSite(readText(input, 'siteUrl', API_MAX_URL_LENGTH))
    if (!site) {
      throw new ApiFailure('invalid_request', 'siteUrl must be an address')
    }
    return site
  })

export const readInterval = (input: Input) =>
  readOrNull(input, 'intervalMinutes', () => {
    const minutes = FETCH_INTERVALS_MINUTES.find(
      item => item === input.intervalMinutes
    )
    if (minutes === undefined) {
      throw new ApiFailure(
        'invalid_request',
        `intervalMinutes must be null or one of ${FETCH_INTERVALS_MINUTES.join(', ')}`
      )
    }
    return minutes
  })
