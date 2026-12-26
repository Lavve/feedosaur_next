import { Button } from '@mui/material'
import { useSnackbar } from 'notistack'
import type { Dispatch, SetStateAction } from 'react'
import { UNDO_VISIBLE_MS } from '@/constants/articles'
import { sendReadAll, sendUndoReadAll } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { Article, ArticleQuery } from '@/types/articles'

export const useReadAll = (
  query: ArticleQuery,
  loadedAt: number,
  articles: Article[],
  setArticles: Dispatch<SetStateAction<Article[]>>
) => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar()
  const { refresh: refreshCounts } = useCounts()

  /** Only what was unread before, so that later changes are kept. */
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
      enqueueSnackbar('Could not undo', { variant: 'error' })
    }
  }

  return async () => {
    const unreadIds = new Set(
      articles.filter(({ isRead }) => !isRead).map(({ id }) => id)
    )
    setArticles(current =>
      current.map(article => ({ ...article, isRead: true }))
    )
    try {
      const { batch, count } = await sendReadAll(query, loadedAt)
      refreshCounts()
      enqueueSnackbar(
        `${count} ${count === 1 ? 'article' : 'articles'} marked as read`,
        {
          variant: 'success',
          autoHideDuration: UNDO_VISIBLE_MS,
          action: key => (
            <Button
              color='inherit'
              onClick={() => {
                closeSnackbar(key)
                undo(batch, unreadIds)
              }}
            >
              Undo
            </Button>
          ),
        }
      )
    } catch {
      restore(unreadIds)
      enqueueSnackbar('Could not mark all as read', { variant: 'error' })
    }
  }
}
