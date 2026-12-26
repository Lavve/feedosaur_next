import { useSnackbar } from 'notistack'
import { useTransition } from 'react'
import { retryFeed } from '@/app/(app)/feeds/actions'
import type { Subscription } from '@/types/feeds'

export const useRetryFeed = ({ id, title }: Subscription) => {
  const { enqueueSnackbar } = useSnackbar()
  const [isPending, startTransition] = useTransition()

  const retry = () =>
    startTransition(async () => {
      const { error } = await retryFeed(id)
      enqueueSnackbar(error ? `${title}: ${error}` : `${title} works again`, {
        variant: error ? 'error' : 'success',
      })
    })

  return { retry, isPending }
}
