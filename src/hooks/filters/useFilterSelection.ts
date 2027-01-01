import { useTranslations } from 'next-intl'
import { useState } from 'react'
import {
  removeFilters,
  switchFilters,
} from '@/app/(app)/(feeds)/filters/actions'
import { useChangeMany } from '@/hooks/useChangeMany'
import { useSelection } from '@/hooks/useSelection'
import type { Filter } from '@/types/filters'

export const useFilterSelection = (filters: Filter[]) => {
  const t = useTranslations('filters')
  const selection = useSelection(filters.map(({ id }) => id))
  const [isAsking, setIsAsking] = useState(false)
  /** Stays while the dialog closes, when nothing is chosen any more. */
  const [askedCount, setAskedCount] = useState(0)
  const { chosen, clear } = selection
  const { isPending, change } = useChangeMany(isDone => {
    setIsAsking(false)
    if (isDone) {
      clear()
    }
  })
  const chosenFilters = filters.filter(({ id }) => chosen.includes(id))

  return {
    ...selection,
    isSelecting: selection.isSelecting && filters.length > 0,
    isAsking,
    askedCount,
    isPending,
    canTurnOn: chosenFilters.some(({ isEnabled }) => !isEnabled),
    canTurnOff: chosenFilters.some(({ isEnabled }) => isEnabled),
    turnOn: () =>
      change(
        () => switchFilters(chosen, true),
        count => t('turnedOn', { count })
      ),
    turnOff: () =>
      change(
        () => switchFilters(chosen, false),
        count => t('turnedOff', { count })
      ),
    remove: () =>
      change(
        () => removeFilters(chosen),
        count => t('deleted', { count })
      ),
    ask: () => {
      setAskedCount(chosen.length)
      setIsAsking(true)
    },
    cancel: () => setIsAsking(false),
  }
}
