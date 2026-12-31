import { ApiFailure } from '@/lib/api/ApiFailure'
import { getFilter } from '@/lib/db/filters'
import type { Filter } from '@/types/filters'

export const toPublicFilter = (filter: Filter) => ({
  id: filter.id,
  feedId: filter.subscriptionId,
  categoryId: filter.categoryId,
  match: filter.match,
  conditions: filter.conditions.map(({ field, op, values }) => ({
    field,
    op,
    value: values[0],
    values,
  })),
  action: filter.action,
  isEnabled: filter.isEnabled,
  notifies: filter.notifies,
  matchCount: filter.matchCount,
})

export const getExistingFilter = (userId: number, id: number) => {
  const filter = getFilter(userId, id)
  if (!filter) {
    throw new ApiFailure('not_found')
  }
  return filter
}
