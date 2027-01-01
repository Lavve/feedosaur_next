import { useTransition } from 'react'
import { useNotify } from '@/hooks/useNotify'
import type { ChangeManyResult } from '@/types/selection'

/** Changes the rows that are chosen, and says how many there were. */
export const useChangeMany = (onEnd: (isDone: boolean) => void) => {
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()

  const change = (
    action: () => Promise<ChangeManyResult>,
    getText: (count: number) => string
  ) =>
    startTransition(async () => {
      const result = await action()
      if ('error' in result) {
        showError(result.error)
      } else {
        showSuccess(getText(result.count))
      }
      onEnd(!('error' in result))
    })

  return { isPending, change }
}
