import { useSnackbar } from 'notistack'
import { useCallback } from 'react'
import { sendArticleChange } from '@/lib/api/client'
import type { Article, ArticleChange } from '@/types/articles'

/** Changes show at once, and are taken back if the server cannot save them. */
export const useArticleActions = (
  changeArticle: (id: number, change: Partial<Article>) => void
) => {
  const { enqueueSnackbar } = useSnackbar()

  const save = useCallback(
    async (
      { id, isRead, isSaved }: Article,
      change: ArticleChange,
      errorMessage: string
    ) => {
      changeArticle(id, change)
      try {
        await sendArticleChange(id, change)
      } catch {
        changeArticle(id, 'isRead' in change ? { isRead } : { isSaved })
        enqueueSnackbar(errorMessage, {
          variant: 'error',
          key: errorMessage,
          preventDuplicate: true,
        })
      }
    },
    [changeArticle, enqueueSnackbar]
  )

  const markRead = useCallback(
    (article: Article) => {
      if (!article.isRead) {
        save(article, { isRead: true }, 'Could not mark as read')
      }
    },
    [save]
  )
  const toggleRead = useCallback(
    (article: Article) =>
      save(
        article,
        { isRead: !article.isRead },
        'Could not change the article'
      ),
    [save]
  )
  const toggleSaved = useCallback(
    (article: Article) =>
      save(
        article,
        { isSaved: !article.isSaved },
        'Could not save the article'
      ),
    [save]
  )

  return { markRead, toggleRead, toggleSaved }
}
