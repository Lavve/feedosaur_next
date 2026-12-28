import { type RefObject, useEffect, useLayoutEffect, useState } from 'react'
import type { ArticleQuery, KeptList } from '@/types/articles'
import {
  findKeptList,
  getStep,
  isReturning,
  keepList,
  restorePlace,
} from '@/utils/keptSteps'

/** The list as the user left it, when they go back to it. */
export const useKeptList = (query: ArticleQuery) =>
  useState(() => findKeptList(query))[0]

export const useKeepList = (
  listRef: RefObject<HTMLElement | null>,
  {
    query,
    articles,
    endCursor,
    hasMore,
    contents,
    openId,
    loadedAt,
    pageLoadedAt,
  }: KeptList
) => {
  const [step, setStep] = useState<string | null>(null)

  useLayoutEffect(() => {
    const page = listRef.current?.closest('main')
    if (page && isReturning()) {
      restorePlace(page)
    } else if (page) {
      page.scrollTop = 0
    }
    setStep(getStep())
  }, [listRef])

  useEffect(() => {
    if (step !== null) {
      keepList(step, {
        query,
        articles,
        endCursor,
        hasMore,
        contents,
        openId,
        loadedAt,
        pageLoadedAt,
      })
    }
  }, [
    step,
    query,
    articles,
    endCursor,
    hasMore,
    contents,
    openId,
    loadedAt,
    pageLoadedAt,
  ])
}
