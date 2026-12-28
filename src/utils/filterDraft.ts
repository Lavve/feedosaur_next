import {
  FILTER_ACTIONS,
  FILTER_FIELDS,
  FILTER_MAX_CONDITIONS,
  FILTER_MAX_VALUE_LENGTH,
  FILTER_NAME_MAX_LENGTH,
  FILTER_OPERATORS,
} from '@/constants/filters'
import type { FilterCondition, FilterDraft } from '@/types/filters'

const isOneOf = <T extends string>(
  values: readonly T[],
  value: unknown
): value is T => values.some(item => item === value)

const isIdOrNull = (value: unknown): value is number | null =>
  value === null || Number.isSafeInteger(value)

/** Sorted, so that the same choice always looks the same. */
const parseIds = (value: unknown) =>
  Array.isArray(value)
    ? [...new Set<number>(value.filter(Number.isSafeInteger))].sort(
        (a, b) => a - b
      )
    : []

const parseCondition = (value: unknown): FilterCondition | null => {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  const { field, op, value: text } = value as Record<string, unknown>
  return isOneOf(FILTER_FIELDS, field) &&
    isOneOf(FILTER_OPERATORS, op) &&
    typeof text === 'string' &&
    text.trim() !== '' &&
    text.length <= FILTER_MAX_VALUE_LENGTH
    ? { field, op, value: text.trim() }
    : null
}

export const parseFilterDraft = (body: unknown): FilterDraft | null => {
  if (typeof body !== 'object' || body === null) {
    return null
  }
  const {
    subscriptionId,
    categoryId,
    match,
    conditions,
    action,
    name,
    templateIds,
  } = body as Record<string, unknown>
  // Nobody is told about articles that are hidden
  const notifies =
    (body as Record<string, unknown>).notifies === true && action !== 'hide'
  if (
    !isIdOrNull(subscriptionId) ||
    !isIdOrNull(categoryId) ||
    (subscriptionId !== null && categoryId !== null) ||
    !isOneOf(['all', 'any'], match) ||
    !isOneOf(FILTER_ACTIONS, action) ||
    (action === 'none' && !notifies) ||
    !Array.isArray(conditions) ||
    conditions.length === 0 ||
    conditions.length > FILTER_MAX_CONDITIONS
  ) {
    return null
  }
  const parsed = conditions.map(parseCondition)
  return parsed.every(condition => condition !== null)
    ? {
        subscriptionId,
        categoryId,
        match,
        conditions: parsed,
        action,
        notifies,
        name:
          typeof name === 'string'
            ? name.trim().slice(0, FILTER_NAME_MAX_LENGTH)
            : '',
        templateIds: notifies ? parseIds(templateIds) : [],
      }
    : null
}
