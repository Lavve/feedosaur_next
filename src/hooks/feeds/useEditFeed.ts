import {
  type ChangeEvent,
  type SyntheticEvent,
  useActionState,
  useState,
} from 'react'
import { editFeed } from '@/app/(app)/(feeds)/feeds/actions'
import type { SubscriptionDetails } from '@/types/feeds'

const getInitialValues = (feed: SubscriptionDetails) => ({
  title: feed.customTitle ?? '',
  category: feed.category ?? '',
  address: feed.url,
  site: feed.customSiteUrl ?? '',
  interval: String(feed.intervalMinutes ?? ''),
  fullArticles: feed.fullArticles?.isOn ? 'on' : '',
})

export const useEditFeed = (feed: SubscriptionDetails) => {
  const [state, formAction, isPending] = useActionState(editFeed, {})
  const [values, setValues] = useState(getInitialValues(feed))
  const hasChanges = Object.entries(getInitialValues(feed)).some(
    ([name, value]) => values[name as keyof typeof values].trim() !== value
  )

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({ ...current, [target.name]: target.value }))
  const handleSwitch = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({
      ...current,
      [target.name]: target.checked ? 'on' : '',
    }))
  const handleCategoryChange = (_event: SyntheticEvent | null, value: string) =>
    setValues(current => ({ ...current, category: value }))

  return {
    state,
    formAction,
    isPending,
    values,
    hasChanges,
    handleChange,
    handleSwitch,
    handleCategoryChange,
  }
}
