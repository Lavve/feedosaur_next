import {
  type ChangeEvent,
  type SyntheticEvent,
  useActionState,
  useState,
} from 'react'
import { addFeed } from '@/app/(app)/(feeds)/feeds/actions'
import type { FeedCandidate } from '@/types/feeds'

export const useAddFeed = (candidates: FeedCandidate[]) => {
  const [state, formAction, isPending] = useActionState(addFeed, {})
  const [url, setUrl] = useState(
    candidates.find(({ isSubscribed }) => !isSubscribed)?.url ?? ''
  )
  const [category, setCategory] = useState('')
  const [hasFullArticles, setHasFullArticles] = useState(false)

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) =>
    setUrl(event.target.value)
  const handleCategoryChange = (_event: SyntheticEvent | null, value: string) =>
    setCategory(value)
  const handleFullArticlesChange = (event: ChangeEvent<HTMLInputElement>) =>
    setHasFullArticles(event.target.checked)

  return {
    state,
    formAction,
    isPending,
    url,
    handleUrlChange,
    category,
    handleCategoryChange,
    hasFullArticles,
    handleFullArticlesChange,
  }
}
