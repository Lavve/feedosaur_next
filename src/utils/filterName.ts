import { FILTER_NAME_MAX_LENGTH } from '@/constants/filters'
import type { FilterCondition } from '@/types/filters'
import { truncate } from '@/utils/text'

export const getFilterName = (name: string, conditions: FilterCondition[]) => {
  const wanted = conditions.filter(({ op }) => op !== 'not_contains')
  const values = (wanted.length > 0 ? wanted : conditions).flatMap(
    ({ values }) => values
  )
  return name || truncate(values.join(', '), FILTER_NAME_MAX_LENGTH)
}
