import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { retryFeed } from '@/app/(app)/feeds/actions'
import { useNotify } from '@/hooks/useNotify'
import type { Subscription } from '@/types/feeds'

export const useRetryFeed = ({ id, title }: Subscription) => {
  const t = useTranslations('feeds')
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()

  const retry = () =>
    startTransition(async () => {
      const { error } = await retryFeed(id)
      if (error) {
        showError(t('retryFailed', { title, reason: error }))
      } else {
        showSuccess(t('retryWorked', { title }))
      }
    })

  return { retry, isPending }
}
