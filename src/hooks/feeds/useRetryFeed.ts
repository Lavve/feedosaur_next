import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'
import { useTransition } from 'react'
import { retryFeed } from '@/app/(app)/feeds/actions'
import type { Subscription } from '@/types/feeds'

export const useRetryFeed = ({ id, title }: Subscription) => {
  const t = useTranslations('feeds')
  const { enqueueSnackbar } = useSnackbar()
  const [isPending, startTransition] = useTransition()

  const retry = () =>
    startTransition(async () => {
      const { error } = await retryFeed(id)
      enqueueSnackbar(
        error
          ? t('retryFailed', { title, reason: error })
          : t('retryWorked', { title }),
        {
          variant: error ? 'error' : 'success',
        }
      )
    })

  return { retry, isPending }
}
