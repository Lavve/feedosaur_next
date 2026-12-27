import { useLayoutEffect, useRef } from 'react'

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
