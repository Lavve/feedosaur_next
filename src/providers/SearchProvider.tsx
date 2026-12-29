'use client'

import { createContext, useContext } from 'react'
import SearchDialog from '@/components/articles/SearchDialog'
import { useSearchDialog } from '@/hooks/articles/useSearchDialog'
import type { ChildrenProps } from '@/types/components'

type Search = Pick<
  ReturnType<typeof useSearchDialog>,
  'openSearch' | 'takeChosenId'
>

const SearchContext = createContext<Search | null>(null)

export const useSearch = () => {
  const context = useContext(SearchContext)
  if (!context) {
    throw new Error('useSearch must be used inside SearchProvider')
  }
  return context
}

const SearchProvider = ({ children }: ChildrenProps) => {
  const { isOpen, close, showHits, openSearch, takeChosenId } =
    useSearchDialog()

  return (
    <SearchContext value={{ openSearch, takeChosenId }}>
      {children}
      <SearchDialog open={isOpen} onClose={close} onShowHits={showHits} />
    </SearchContext>
  )
}

export default SearchProvider
