import { type Dispatch, type SetStateAction, useEffect, useRef } from 'react'
import { MAX_IDS_PER_REQUEST } from '@/constants/articles'
import { fetchListedArticles } from '@/lib/api/client'
import type { Article, ArticleQuery } from '@/types/articles'
import { splitInto } from '@/utils/splitInto'
import { updateArticles } from '@/utils/updateArticles'

/** Things can have changed since the list was left, such as a new filter. */
export const useCheckArticles = (
  isOutdated: boolean,
  query: ArticleQuery,
  articles: Article[],
  setArticles: Dispatch<SetStateAction<Article[]>>
) => {
  const asked = useRef(articles)

  useEffect(() => {
    if (!isOutdated) {
      return
    }
    for (const part of splitInto(asked.current, MAX_IDS_PER_REQUEST)) {
      fetchListedArticles(
        query,
        part.map(({ id }) => id)
      )
        .then(listed =>
          setArticles(current => updateArticles(current, part, listed))
        )
        .catch(() => undefined)
    }
  }, [isOutdated, query, setArticles])
}
