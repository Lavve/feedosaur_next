import { type ChangeEvent, useActionState, useState } from 'react'
import { editFeed } from '@/app/(app)/(feeds)/feeds/actions'
import type { SubscriptionDetails } from '@/types/feeds'
import { toCategoryChoice } from '@/utils/toCategoryChoice'

const getInitialValues = (feed: SubscriptionDetails) => ({
  title: feed.customTitle ?? '',
  address: feed.url,
  site: feed.customSiteUrl ?? '',
  interval: String(feed.intervalMinutes ?? ''),
  fullArticles: feed.fullArticles?.isOn ? 'on' : '',
})

export const useEditFeed = (feed: SubscriptionDetails) => {
  const [state, formAction, isPending] = useActionState(editFeed, {})
  const [values, setValues] = useState(getInitialValues(feed))
  const [category, setCategory] = useState(toCategoryChoice(feed.category))
  const categoryName = category.name.trim()
  const hasChanges =
    categoryName !== (feed.category ?? '') ||
    Object.entries(getInitialValues(feed)).some(
      ([name, value]) => values[name as keyof typeof values].trim() !== value
    )

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({ ...current, [target.name]: target.value }))
  const handleSwitch = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({
      ...current,
      [target.name]: target.checked ? 'on' : '',
    }))

  return {
    state,
    formAction,
    isPending,
    values,
    category,
    setCategory,
    canSave: hasChanges && (!category.isNew || categoryName !== ''),
    handleChange,
    handleSwitch,
  }
}
