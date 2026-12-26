import { useSearchParams } from 'next/navigation'
import { type ChangeEvent, type KeyboardEvent, useMemo, useState } from 'react'
import type { SubscriptionGroup } from '@/types/feeds'
import { findSubscriptions } from '@/utils/findSubscriptions'

const PARAMETER = 'find'

export const useFindSubscriptions = (groups: SubscriptionGroup[]) => {
  const [query, setQuery] = useState(useSearchParams().get(PARAMETER) ?? '')
  const found = useMemo(() => findSubscriptions(groups, query), [groups, query])

  /** Also in the address, so that it is still there after a visit to a feed. */
  const change = (value: string) => {
    setQuery(value)
    const url = new URL(window.location.href)
    if (value.trim()) {
      url.searchParams.set(PARAMETER, value)
    } else {
      url.searchParams.delete(PARAMETER)
    }
    window.history.replaceState(null, '', url)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    change(event.target.value)
  const clear = () => change('')
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      clear()
    }
  }

  return { query, found, handleChange, handleKeyDown, clear }
}
