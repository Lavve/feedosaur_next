import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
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
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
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
      enqueueSnackbar(t('errors.undo'), { variant: 'error' })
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
      enqueueSnackbar(t('readAllDone', { count }), {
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
            {tCommon('undo')}
          </Button>
        ),
      })
    } catch {
      restore(unreadIds)
      enqueueSnackbar(t('errors.readAll'), { variant: 'error' })
    }
  }
}
