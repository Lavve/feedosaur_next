import { type RefObject, useCallback, useLayoutEffect, useRef } from 'react'
import type { ListDensity } from '@/types/userSettings'
import { countPassedRows } from '@/utils/articleRows'

/** Keeps the same article at the top when the rows get another height. */
export const useKeepPlace = (
  listRef: RefObject<HTMLElement | null>,
  density: ListDensity,
  openId: number | null
) => {
  const place = useRef<{ row: Element; top: number } | null>(null)

  const rememberTop = useCallback(() => {
    const list = listRef.current
    const page = list?.closest('main')
    const row =
      list && page && page.scrollTop > 0
        ? list.children[countPassedRows(list, page)]
        : undefined
    place.current = row ? { row, top: row.getBoundingClientRect().top } : null
  }, [listRef])

  // biome-ignore lint/correctness/useExhaustiveDependencies: they move the rows
  useLayoutEffect(() => {
    const page = listRef.current?.closest('main')
    if (!page || !place.current) {
      return
    }
    const { row, top } = place.current
    place.current = null
    const edge = page.getBoundingClientRect().top
    const { top: newTop, height } = row.getBoundingClientRect()
    page.scrollTop += newTop - (top + height > edge ? top : edge)
  }, [listRef, density, openId])

  return rememberTop
}
