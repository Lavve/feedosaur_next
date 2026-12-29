import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { type Dispatch, type SetStateAction, useState } from 'react'
import { UNDO_VISIBLE_MS } from '@/constants/articles'
import { useNotify } from '@/hooks/useNotify'
import { sendReadAll, sendUndoReadAll } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { Article, ArticleQuery } from '@/types/articles'

export const useReadAll = (
  query: ArticleQuery,
  loadedAt: number,
  articles: Article[],
  setArticles: Dispatch<SetStateAction<Article[]>>
) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const { showError, showSuccess, closeMessage } = useNotify()
  const { refresh: refreshCounts } = useCounts()

  const [isAsking, setIsAsking] = useState(false)

  const restore = (unreadIds: Set<number>) =>
    setArticles(current =>
      current.map(article =>
        unreadIds.has(article.id) ? { ...article, isRead: false } : article
      )
    )

  const undo = async (batch: string, unreadIds: Set<number>) => {
    restore(unreadIds)
    try {
      await sendUndoReadAll(batch)
      refreshCounts()
    } catch {
      setArticles(current =>
        current.map(article => ({ ...article, isRead: true }))
      )
      showError(t('errors.undo'))
    }
  }

  const confirm = async () => {
    setIsAsking(false)
    const unreadIds = new Set(
      articles.filter(({ isRead }) => !isRead).map(({ id }) => id)
    )
    setArticles(current =>
      current.map(article => ({ ...article, isRead: true }))
    )
    try {
      const { batch, count } = await sendReadAll(query, loadedAt, [
        ...unreadIds,
      ])
      refreshCounts()
      showSuccess(t('readAllDone', { count }), {
        visibleMs: UNDO_VISIBLE_MS,
        action: key => (
          <Button
            color='inherit'
            onClick={() => {
              closeMessage(key)
              undo(batch, unreadIds)
            }}
          >
            {tCommon('undo')}
          </Button>
        ),
      })
    } catch {
      restore(unreadIds)
      showError(t('errors.readAll'))
    }
  }

  return {
    isAsking,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    confirm,
  }
}
