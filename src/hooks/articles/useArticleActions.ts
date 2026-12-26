import { useSnackbar } from 'notistack'
import { useCallback } from 'react'
import { sendArticleChange } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { Article, ArticleChange } from '@/types/articles'

/** Changes show at once, and are taken back if the server cannot save them. */
export const useArticleActions = (
  changeArticle: (id: number, change: Partial<Article>) => void
) => {
  const { enqueueSnackbar } = useSnackbar()
  const { changeUnread, changeSaved } = useCounts()

  const apply = useCallback(
    ({ id, category }: Article, change: ArticleChange) => {
      changeArticle(id, change)
      if (change.isRead !== undefined) {
        changeUnread(category, change.isRead ? -1 : 1)
      }
      if (change.isSaved !== undefined) {
        changeSaved(change.isSaved ? 1 : -1)
      }
    },
    [changeArticle, changeUnread, changeSaved]
  )

  const save = useCallback(
    async (article: Article, change: ArticleChange, errorMessage: string) => {
      apply(article, change)
      try {
        await sendArticleChange(article.id, change)
      } catch {
        const { isRead, isSaved } = article
        apply(article, 'isRead' in change ? { isRead } : { isSaved })
        enqueueSnackbar(errorMessage, {
          variant: 'error',
          key: errorMessage,
          preventDuplicate: true,
        })
      }
    },
    [apply, enqueueSnackbar]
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
