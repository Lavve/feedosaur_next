import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { sendArticleChange } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { HeardArticle } from '@/types/player'

/** The article does not have to be on the page when its sound ends. */
export const useMarkHeard = (isOn: boolean) => {
  const t = useTranslations('articles.errors')
  const { showError } = useNotify()
  const { refresh: refreshCounts } = useCounts()
  const [heard, setHeard] = useState<HeardArticle | null>(null)

  const markHeard = async (articleId: number) => {
    if (!isOn) {
      return
    }
    try {
      await sendArticleChange(articleId, { isRead: true })
      setHeard({ id: articleId })
      refreshCounts()
    } catch {
      showError(t('markRead'))
    }
  }

  return { heard, markHeard }
}
