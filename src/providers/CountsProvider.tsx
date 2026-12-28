'use client'

import { createContext, useContext } from 'react'
import { useCountsState } from '@/hooks/useCountsState'
import { useKeepPlaceInPage } from '@/hooks/useKeepPlaceInPage'
import { useRefreshOnReturn } from '@/hooks/useRefreshOnReturn'
import { useTidyHistory } from '@/hooks/useTidyHistory'
import { useUnreadOutside } from '@/hooks/useUnreadOutside'
import type { CountsProviderProps } from '@/types/components'
import { getUnreadTotal } from '@/utils/counts'

const CountsContext = createContext<ReturnType<typeof useCountsState> | null>(
  null
)

export const useCounts = () => {
  const context = useContext(CountsContext)
  if (!context) {
    throw new Error('useCounts must be used inside CountsProvider')
  }
  return context
}

const CountsProvider = ({
  initialCounts,
  showsUnreadOutside,
  children,
}: CountsProviderProps) => {
  const state = useCountsState(initialCounts, showsUnreadOutside)
  useKeepPlaceInPage(useRefreshOnReturn())
  useTidyHistory()
  useUnreadOutside(showsUnreadOutside ? getUnreadTotal(state.counts) : 0)

  return <CountsContext value={state}>{children}</CountsContext>
}

export default CountsProvider
