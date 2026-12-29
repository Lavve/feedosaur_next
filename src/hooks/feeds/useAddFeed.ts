import { type ChangeEvent, useActionState, useState } from 'react'
import { addFeed } from '@/app/(app)/(feeds)/feeds/actions'
import type { FeedCandidate } from '@/types/feeds'
import { toCategoryChoice } from '@/utils/toCategoryChoice'

export const useAddFeed = (candidates: FeedCandidate[]) => {
  const [state, formAction, isPending] = useActionState(addFeed, {})
  const [url, setUrl] = useState(
    candidates.find(({ isSubscribed }) => !isSubscribed)?.url ?? ''
  )
  const [category, setCategory] = useState(toCategoryChoice(null))
  const [hasFullArticles, setHasFullArticles] = useState(false)

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) =>
    setUrl(event.target.value)
  const handleFullArticlesChange = (event: ChangeEvent<HTMLInputElement>) =>
    setHasFullArticles(event.target.checked)

  return {
    state,
    formAction,
    isPending,
    url,
    handleUrlChange,
    category,
    setCategory,
    canAdd: !category.isNew || category.name.trim() !== '',
    hasFullArticles,
    handleFullArticlesChange,
  }
}
