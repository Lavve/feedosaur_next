import { useSnackbar } from 'notistack'
import { useState, useTransition } from 'react'

/** Asks first. The action leaves the page, and returns only if it fails. */
export const useConfirm = (action: () => Promise<{ error: string }>) => {
  const { enqueueSnackbar } = useSnackbar()
  const [isAsking, setIsAsking] = useState(false)
  const [isPending, startTransition] = useTransition()

  const confirm = () =>
    startTransition(async () => {
      const { error } = await action()
      setIsAsking(false)
      enqueueSnackbar(error, { variant: 'error' })
    })

  return {
    isAsking,
    isPending,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    confirm,
  }
}
