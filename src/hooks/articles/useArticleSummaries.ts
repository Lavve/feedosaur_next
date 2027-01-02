import { useTranslations } from 'next-intl'
import { useCallback, useState } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { fetchArticleSummary, sendSettings } from '@/lib/api/client'
import type { Article, ArticleContent, ShownSummary } from '@/types/articles'

export const useArticleSummaries = (
  asksFirst: boolean,
  onShow: (article: Article) => void,
  changeArticle: (id: number, change: Partial<Article>) => void
) => {
  const t = useTranslations('articles')
  const { showInfo, showError } = useNotify()
  const [summaries, setSummaries] = useState<Record<number, ShownSummary>>({})
  const [asks, setAsks] = useState(asksFirst)
  const [asked, setAsked] = useState<Article | null>(null)

  const change = useCallback(
    (id: number, summary: ShownSummary) =>
      setSummaries(current => ({ ...current, [id]: summary })),
    []
  )

  const load = useCallback(
    async (article: Article, isConfirmed: boolean) => {
      const { id } = article
      change(id, isConfirmed ? 'loading' : 'checking')
      if (isConfirmed) {
        onShow(article)
      }
      try {
        const result = await fetchArticleSummary(id, isConfirmed)
        if (result.error !== null) {
          change(id, null)
          showError(result.error)
          return
        }
        change(id, result.summary)
        changeArticle(id, { hasSummary: result.summary !== null })
        if (isConfirmed) {
          return
        }
        if (result.summary) {
          onShow(article)
        } else {
          setAsked(article)
        }
      } catch {
        change(id, null)
        showError(t('errors.summary'))
      }
    },
    [change, changeArticle, onShow, showError, t]
  )

  const toggleSummary = useCallback(
    (
      article: Article,
      summary: ShownSummary,
      reason: ArticleContent['noSummary']
    ) => {
      if (reason) {
        showInfo(t(`noSummary.${reason}`))
      } else if (summary) {
        change(article.id, null)
      } else {
        load(article, !asks)
      }
    },
    [asks, change, load, showInfo, t]
  )

  const confirm = (stopsAsking: boolean) => {
    setAsked(null)
    if (asked) {
      load(asked, true)
    }
    if (stopsAsking) {
      setAsks(false)
      sendSettings({ asksBeforeSummary: false }).catch(() => {
        setAsks(true)
        showError(t('errors.summarySetting'))
      })
    }
  }

  return {
    summaries,
    toggleSummary,
    isAsking: asked !== null,
    cancel: () => setAsked(null),
    confirm,
  }
}
