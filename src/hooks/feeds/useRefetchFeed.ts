import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { refetchFeed } from '@/app/(app)/(feeds)/feeds/actions'
import { useNotify } from '@/hooks/useNotify'
import type { Subscription } from '@/types/feeds'

export const useRefetchFeed = ({
  id,
  title,
}: Pick<Subscription, 'id' | 'title'>) => {
  const t = useTranslations('feeds')
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()

  const refetch = () =>
    startTransition(async () => {
      const result = await refetchFeed(id)
      if ('error' in result) {
        showError(t('refetchFailed', { title, reason: result.error }))
        return
      }
      const { newArticles, changedArticles } = result
      showSuccess(
        newArticles === 0 && changedArticles > 0
          ? t('refetchChanged', { title, count: changedArticles })
          : t('refetchNew', { title, count: newArticles })
      )
    })

  return { refetch, isPending }
}
