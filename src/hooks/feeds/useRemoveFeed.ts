import { useSnackbar } from 'notistack'
import { useState, useTransition } from 'react'
import { removeFeed } from '@/app/(app)/feeds/actions'

/** Asks first, since the articles cannot be brought back. */
export const useRemoveFeed = (subscriptionId: number) => {
  const { enqueueSnackbar } = useSnackbar()
  const [isAsking, setIsAsking] = useState(false)
  const [isPending, startTransition] = useTransition()

  const remove = () =>
    startTransition(async () => {
      const { error } = await removeFeed(subscriptionId)
      setIsAsking(false)
      enqueueSnackbar(error, { variant: 'error' })
    })

  return {
    isAsking,
    isPending,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    remove,
  }
}
