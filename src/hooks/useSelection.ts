import { useCallback, useState } from 'react'

/** Rows that are chosen to be changed at once. */
export const useSelection = (ids: number[]) => {
  const [isSelecting, setIsSelecting] = useState(false)
  const [marked, setMarked] = useState<number[]>([])
  const chosen = ids.filter(id => marked.includes(id))
  const isAll = ids.length > 0 && chosen.length === ids.length

  const toggle = useCallback(
    (id: number) =>
      setMarked(current =>
        current.includes(id)
          ? current.filter(item => item !== id)
          : [...current, id]
      ),
    []
  )
  const clear = () => setMarked([])

  return {
    isSelecting: isSelecting && ids.length > 0,
    chosen,
    isAll,
    toggle,
    toggleAll: () => setMarked(isAll ? [] : ids),
    clear,
    start: () => {
      clear()
      setIsSelecting(true)
    },
    stop: () => setIsSelecting(false),
  }
}
