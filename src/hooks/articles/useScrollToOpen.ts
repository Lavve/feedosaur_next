import { useLayoutEffect, useRef } from 'react'

/** Puts an article at the top of the screen when it is opened. */
export const useScrollToOpen = (isOpen: boolean) => {
  const rowRef = useRef<HTMLLIElement>(null)

  useLayoutEffect(() => {
    const row = rowRef.current
    if (isOpen && row) {
      row.querySelector('button')?.focus({ preventScroll: true })
      row.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [isOpen])

  return rowRef
}
