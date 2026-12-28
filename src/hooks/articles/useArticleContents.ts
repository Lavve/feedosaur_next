import { useEffect, useRef, useState } from 'react'
import { MAX_IDS_PER_REQUEST } from '@/constants/articles'
import { fetchArticleContents } from '@/lib/api/client'
import type { Article, ArticleContents } from '@/types/articles'
import { splitInto } from '@/utils/splitInto'

export const useArticleContents = (
  articles: Article[],
  kept: ArticleContents = {},
  isOutdated = false
) => {
  const [contents, setContents] = useState(kept)
  const requested = useRef(
    new Set(isOutdated ? [] : Object.keys(kept).map(Number))
  )

  useEffect(() => {
    const ids = articles
      .map(({ id }) => id)
      .filter(id => !requested.current.has(id))
    for (const id of ids) {
      requested.current.add(id)
    }
    for (const part of splitInto(ids, MAX_IDS_PER_REQUEST)) {
      fetchArticleContents(part)
        .then(loaded => setContents(current => ({ ...current, ...loaded })))
        .catch(() => {
          for (const id of part) {
            requested.current.delete(id)
          }
        })
    }
  }, [articles])

  return contents
}
