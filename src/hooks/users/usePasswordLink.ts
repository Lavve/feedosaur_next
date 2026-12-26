import { useState, useTransition } from 'react'
import { submitPasswordLink } from '@/app/(app)/settings/users/actions'
import { useNotify } from '@/hooks/useNotify'

export const usePasswordLink = (userId: number) => {
  const { showError } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [token, setToken] = useState<string>()

  const createLink = () =>
    startTransition(async () => {
      const result = await submitPasswordLink(userId)
      if ('error' in result) {
        showError(result.error)
      } else {
        setToken(result.token)
      }
    })

  return { token, isPending, createLink }
}
