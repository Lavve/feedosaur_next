import { useLayoutEffect, useRef } from 'react'

/**
 * Keeps the start of an opened article in view. When the article above is
 * closed at the same time, everything below it moves up.
 */
export const useScrollToOpen = (isOpen: boolean, hasText: boolean) => {
  const rowRef = useRef<HTMLLIElement>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: hasText makes the row taller, so it is checked again
  useLayoutEffect(() => {
    const row = rowRef.current
    const list = row?.closest('main')
    if (!isOpen || !row || !list) {
      return
    }
    row.querySelector('button')?.focus({ preventScroll: true })
    const bar = list.querySelector('[data-toolbar]')
    const top = bar ? bar.getBoundingClientRect().height : 0
    const start =
      row.getBoundingClientRect().top - list.getBoundingClientRect().top - top
    const end =
      row.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom
    if (start < 0 || end > 0) {
      list.scrollTop += start
    }
  }, [isOpen, hasText])

  return rowRef
}
