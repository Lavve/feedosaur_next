import { useTranslations } from 'next-intl'
import { type KeyboardEvent, useState } from 'react'
import { useHideSuggestions } from '@/hooks/feeds/useHideSuggestions'
import { useSelection } from '@/hooks/useSelection'
import type { HiddenSuggestion } from '@/types/suggestions'

export const useHiddenSuggestions = (suggestions: HiddenSuggestion[]) => {
  const t = useTranslations('feeds.suggestions')
  const [query, setQuery] = useState('')
  const wanted = query.trim().toLowerCase()
  const found = suggestions.filter(({ host, title }) =>
    `${title ?? ''} ${host}`.toLowerCase().includes(wanted)
  )
  const selection = useSelection(found.map(({ host }) => host))
  const { isPending, change } = useHideSuggestions()

  const showAgain = (hosts: string[]) => {
    change(hosts, false, t('shownAgain', { count: hosts.length }))
    selection.clear()
  }

  return {
    ...selection,
    isSelecting: selection.isSelecting && suggestions.length > 0,
    query,
    setQuery,
    handleKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setQuery('')
      }
    },
    found,
    isPending,
    showAgain,
  }
}
