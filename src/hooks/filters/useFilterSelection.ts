import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import {
  removeFilters,
  switchFilters,
} from '@/app/(app)/(feeds)/filters/actions'
import { useNotify } from '@/hooks/useNotify'
import { useSelection } from '@/hooks/useSelection'
import type { ChangeFiltersResult, Filter } from '@/types/filters'

export const useFilterSelection = (filters: Filter[]) => {
  const t = useTranslations('filters')
  const { showError, showSuccess } = useNotify()
  const selection = useSelection(filters.map(({ id }) => id))
  const [isAsking, setIsAsking] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { chosen, clear } = selection
  const chosenFilters = filters.filter(({ id }) => chosen.includes(id))

  const change = (
    action: () => Promise<ChangeFiltersResult>,
    done: 'turnedOn' | 'turnedOff' | 'deleted'
  ) =>
    startTransition(async () => {
      const result = await action()
      setIsAsking(false)
      if ('error' in result) {
        showError(result.error)
        return
      }
      clear()
      showSuccess(t(done, { count: result.count }))
    })

  return {
    ...selection,
    isAsking,
    isPending,
    canTurnOn: chosenFilters.some(({ isEnabled }) => !isEnabled),
    canTurnOff: chosenFilters.some(({ isEnabled }) => isEnabled),
    turnOn: () => change(() => switchFilters(chosen, true), 'turnedOn'),
    turnOff: () => change(() => switchFilters(chosen, false), 'turnedOff'),
    remove: () => change(() => removeFilters(chosen), 'deleted'),
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
  }
}
