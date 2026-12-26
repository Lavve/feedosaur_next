import { useState, useTransition } from 'react'
import { useNotify } from '@/hooks/useNotify'

/** Asks first. The action leaves the page, and returns only if it fails. */
export const useConfirm = (action: () => Promise<{ error: string }>) => {
  const { showError } = useNotify()
  const [isAsking, setIsAsking] = useState(false)
  const [isPending, startTransition] = useTransition()

  const confirm = () =>
    startTransition(async () => {
      const { error } = await action()
      setIsAsking(false)
      showError(error)
    })

  return {
    isAsking,
    isPending,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    confirm,
  }
}
