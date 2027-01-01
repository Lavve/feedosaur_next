import { useCallback, useState } from 'react'

/** Rows that are chosen to be changed at once. */
export const useSelection = <Id extends number | string>(ids: Id[]) => {
  const [isSelecting, setIsSelecting] = useState(false)
  const [marked, setMarked] = useState<Id[]>([])
  const chosen = ids.filter(id => marked.includes(id))

  const toggle = useCallback(
    (id: Id) =>
      setMarked(current =>
        current.includes(id)
          ? current.filter(item => item !== id)
          : [...current, id]
      ),
    []
  )
  const toggleMany = (many: Id[]) =>
    setMarked(current => {
      const others = current.filter(id => !many.includes(id))
      return many.every(id => current.includes(id))
        ? others
        : [...others, ...many]
    })
  const clear = () => setMarked([])

  return {
    isSelecting,
    chosen,
    toggle,
    toggleMany,
    toggleAll: () => toggleMany(ids),
    clear,
    start: () => {
      clear()
      setIsSelecting(true)
    },
    stop: () => setIsSelecting(false),
  }
}
