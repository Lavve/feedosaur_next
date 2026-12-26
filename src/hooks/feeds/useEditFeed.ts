import {
  type ChangeEvent,
  type SyntheticEvent,
  useActionState,
  useState,
} from 'react'
import { editFeed } from '@/app/(app)/feeds/actions'
import type { SubscriptionDetails } from '@/types/feeds'

export const useEditFeed = (feed: SubscriptionDetails) => {
  const [state, formAction, isPending] = useActionState(editFeed, {})
  const [values, setValues] = useState({
    title: feed.customTitle ?? '',
    category: feed.category ?? '',
    address: feed.url,
    interval: String(feed.intervalMinutes ?? ''),
  })

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({ ...current, [target.name]: target.value }))
  const handleCategoryChange = (_event: SyntheticEvent | null, value: string) =>
    setValues(current => ({ ...current, category: value }))

  return {
    state,
    formAction,
    isPending,
    values,
    handleChange,
    handleCategoryChange,
  }
}
