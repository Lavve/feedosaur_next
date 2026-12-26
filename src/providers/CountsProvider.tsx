'use client'

import { createContext, useContext } from 'react'
import { useCountsState } from '@/hooks/useCountsState'
import type { CountsProviderProps } from '@/types/components'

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

const CountsProvider = ({ initialCounts, children }: CountsProviderProps) => (
  <CountsContext value={useCountsState(initialCounts)}>
    {children}
  </CountsContext>
)

export default CountsProvider
