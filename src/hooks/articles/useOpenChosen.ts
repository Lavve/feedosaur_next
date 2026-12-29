import { useEffect, useEffectEvent } from 'react'
import { useSearch } from '@/providers/SearchProvider'
import type { Article } from '@/types/articles'

/** Opens the article that the user chose in the search dialog. */
export const useOpenChosen = (
  isReady: boolean,
  articles: Article[],
  open: (article: Article) => void
) => {
  const { takeChosenId } = useSearch()

  const openChosen = useEffectEvent(() => {
    const chosenId = takeChosenId()
    const article = articles.find(({ id }) => id === chosenId)
    if (article) {
      open(article)
    }
  })

  useEffect(() => {
    if (isReady) {
      openChosen()
    }
  }, [isReady])
}
