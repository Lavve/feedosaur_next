import { useTranslations } from 'next-intl'
import { useCallback } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { sendArticleChange, sendArticlesRead } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { Article, ArticleChange } from '@/types/articles'

export const useArticleActions = (
  changeArticle: (id: number, change: Partial<Article>) => void
) => {
  const t = useTranslations('articles.errors')
  const { showError } = useNotify()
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
        showError(errorMessage)
      }
    },
    [apply, showError]
  )

  const markRead = useCallback(
    (article: Article) => {
      if (!article.isRead) {
        save(article, { isRead: true }, t('markRead'))
      }
    },
    [save, t]
  )
  const markManyRead = useCallback(
    async (articles: Article[]) => {
      for (const article of articles) {
        apply(article, { isRead: true })
      }
      try {
        await sendArticlesRead(articles.map(({ id }) => id))
      } catch {
        for (const article of articles) {
          apply(article, { isRead: false })
        }
        showError(t('markRead'))
      }
    },
    [apply, showError, t]
  )
  const toggleRead = useCallback(
    (article: Article) =>
      save(article, { isRead: !article.isRead }, t('change')),
    [save, t]
  )
  const toggleSaved = useCallback(
    (article: Article) =>
      save(article, { isSaved: !article.isSaved }, t('save')),
    [save, t]
  )

  return { markRead, markManyRead, toggleRead, toggleSaved }
}
