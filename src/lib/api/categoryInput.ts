import {
  CATEGORY_COLORS,
  CATEGORY_NAME_MAX_LENGTH,
} from '@/constants/categories'
import { OPML_MAX_FEEDS } from '@/constants/feeds'
import { ApiFailure } from '@/lib/api/ApiFailure'
import {
  type Input,
  readChoice,
  readIds,
  readOrNull,
  readText,
} from '@/lib/api/apiInput'
import {
  getCategoryFeeds,
  getCategoryId,
  saveCategory,
} from '@/lib/db/categories'
import { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'
import type { CategoryDraft } from '@/types/categories'

const COLORS = Object.keys(CATEGORY_COLORS) as (keyof typeof CATEGORY_COLORS)[]
const ICONS = Object.keys(CATEGORY_ICONS) as (keyof typeof CATEGORY_ICONS)[]

export const CATEGORY_FIELDS = ['name', 'color', 'icon', 'feedIds']

const readFeedIds = (input: Input, userId: number) => {
  if (Array.isArray(input.feedIds) && input.feedIds.length === 0) {
    return []
  }
  const ids = readIds(input.feedIds, OPML_MAX_FEEDS, 'feedIds')
  const known = new Set(getCategoryFeeds(userId).map(({ id }) => id))
  const missing = ids.find(id => !known.has(id))
  if (missing !== undefined) {
    throw new ApiFailure('invalid_request', `There is no feed ${missing}`)
  }
  return ids
}

/** Must run in a transaction. What is left out stays as it was. */
export const saveCategoryInput = (
  userId: number,
  id: number | null,
  input: Input,
  current: CategoryDraft
) => {
  const pick = <T>(name: string, read: () => T, kept: T) =>
    input[name] === undefined ? kept : read()
  const name =
    id === null || input.name !== undefined
      ? readText(input, 'name', CATEGORY_NAME_MAX_LENGTH).trim()
      : current.name
  const existing = getCategoryId(userId, name)
  // The pages merge the two, which is not what a program expects
  if (existing !== null && existing !== id) {
    throw new ApiFailure('already_exists', 'There is a category with that name')
  }
  return saveCategory(userId, id, {
    name,
    color: pick(
      'color',
      () =>
        readOrNull(input, 'color', () => readChoice(input, 'color', COLORS)) ??
        null,
      current.color
    ),
    icon: pick(
      'icon',
      () =>
        readOrNull(input, 'icon', () => readChoice(input, 'icon', ICONS)) ??
        null,
      current.icon
    ),
    subscriptionIds: pick(
      'feedIds',
      () => readFeedIds(input, userId),
      current.subscriptionIds
    ),
  })
}
