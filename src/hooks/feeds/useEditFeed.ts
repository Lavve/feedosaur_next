import {
  type ChangeEvent,
  type SubmitEvent,
  startTransition,
  useActionState,
  useState,
} from 'react'
import { editFeed } from '@/app/(app)/(feeds)/feeds/actions'
import type { SubscriptionDetails } from '@/types/feeds'
import { toCategoryChoice } from '@/utils/toCategoryChoice'

const getInitialValues = (feed: SubscriptionDetails) => ({
  title: feed.customTitle ?? '',
  address: feed.url,
  site: feed.customSiteUrl ?? '',
  interval: String(feed.intervalMinutes ?? ''),
  readAfterDays: String(feed.readAfterDays ?? ''),
  fullArticles: feed.fullArticles?.isOn ? 'on' : '',
})

export const useEditFeed = (feed: SubscriptionDetails) => {
  const [state, formAction, isPending] = useActionState(editFeed, {})
  const [values, setValues] = useState(getInitialValues(feed))
  const [category, setCategory] = useState(toCategoryChoice(feed.category))
  const [asked, setAsked] = useState<FormData | null>(null)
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

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    const address = values.address.trim()
    if (address && address !== feed.url) {
      event.preventDefault()
      setAsked(new FormData(event.currentTarget))
    }
  }

  const confirm = () => {
    setAsked(null)
    if (asked) {
      startTransition(() => formAction(asked))
    }
  }

  return {
    state,
    formAction,
    handleSubmit,
    isAsking: asked !== null,
    cancel: () => setAsked(null),
    confirm,
    isPending,
    values,
    category,
    setCategory,
    canSave: hasChanges && (!category.isNew || categoryName !== ''),
    handleChange,
    handleSwitch,
  }
}
