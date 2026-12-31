import type { SQLOutputValue } from 'node:sqlite'
import type { FilterCondition } from '@/types/filters'

type StoredCondition = Omit<FilterCondition, 'values'> & {
  values?: string[]
  value?: string
}

/** Filters saved before a condition could have several words have one `value`. */
export const readConditions = (stored: SQLOutputValue): FilterCondition[] =>
  (JSON.parse(String(stored)) as StoredCondition[]).map(
    ({ field, op, values, value }) => ({
      field,
      op,
      values: values ?? [value ?? ''],
    })
  )
