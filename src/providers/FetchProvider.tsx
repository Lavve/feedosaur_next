'use client'

import { createContext, useContext } from 'react'
import { useFetchNow } from '@/hooks/feeds/useFetchNow'
import type { ChildrenProps } from '@/types/components'

const FetchContext = createContext<ReturnType<typeof useFetchNow> | null>(null)

export const useFetch = () => {
  const context = useContext(FetchContext)
  if (!context) {
    throw new Error('useFetch must be used inside FetchProvider')
  }
  return context
}

const FetchProvider = ({ children }: ChildrenProps) => (
  <FetchContext value={useFetchNow()}>{children}</FetchContext>
)

export default FetchProvider
