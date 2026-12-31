import {
  FILTER_ACTIONS,
  FILTER_FIELDS,
  FILTER_MAX_CONDITIONS,
  FILTER_MAX_VALUE_LENGTH,
  FILTER_MAX_WORDS,
  FILTER_OPERATORS,
} from '@/constants/filters'
import { ApiFailure } from '@/lib/api/ApiFailure'
import { type Input, readChoice, readId, readOrNull } from '@/lib/api/apiInput'
import { hasFilterPlace } from '@/lib/db/filters'
import type { FilterDraft } from '@/types/filters'
import { parseFilterDraft } from '@/utils/filterDraft'

export const FILTER_FIELD_NAMES = [
  'feedId',
  'categoryId',
  'match',
  'conditions',
  'action',
]

export const NEW_FILTER: FilterDraft = {
  subscriptionId: null,
  categoryId: null,
  match: 'all',
  conditions: [],
  action: 'hide',
  notifies: false,
  name: '',
  templateIds: [],
}

const invalid = (message: string) => new ApiFailure('invalid_request', message)

/** A filter is for one place, so a new one takes the place of the other. */
const readFilterPlace = (input: Input, current: FilterDraft) => {
  const subscriptionId = readOrNull(input, 'feedId', () =>
    readId(input, 'feedId')
  )
  const categoryId = readOrNull(input, 'categoryId', () =>
    readId(input, 'categoryId')
  )
  if (subscriptionId && categoryId) {
    throw invalid('feedId and categoryId cannot be used together')
  }
  if (subscriptionId) {
    return { subscriptionId, categoryId: null }
  }
  if (categoryId) {
    return { subscriptionId: null, categoryId }
  }
  return {
    subscriptionId: subscriptionId === null ? null : current.subscriptionId,
    categoryId: categoryId === null ? null : current.categoryId,
  }
}

/** What is left out is taken from the current one. */
export const readFilter = (
  input: Input,
  userId: number,
  current: FilterDraft
) => {
  const place = readFilterPlace(input, current)
  const action = readChoice(input, 'action', FILTER_ACTIONS, current.action)
  if (action === 'none' && !current.notifies) {
    throw invalid('action can only be none for a filter that notifies')
  }
  const draft = parseFilterDraft({
    ...current,
    ...place,
    match: readChoice(input, 'match', ['all', 'any'], current.match),
    conditions: input.conditions ?? current.conditions,
    action,
  })
  if (!draft) {
    throw invalid(
      `conditions must be 1 to ${FILTER_MAX_CONDITIONS} objects with field (${FILTER_FIELDS.join(', ')}), op (${FILTER_OPERATORS.join(', ')}) and values, 1 to ${FILTER_MAX_WORDS} texts of 1 to ${FILTER_MAX_VALUE_LENGTH} characters`
    )
  }
  if (!hasFilterPlace(userId, draft)) {
    throw invalid('The feed or the category does not exist')
  }
  return draft
}
