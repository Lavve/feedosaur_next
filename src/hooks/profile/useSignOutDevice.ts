import { useTranslations } from 'next-intl'
import { useCallback, useTransition } from 'react'
import { signOutDevice } from '@/app/(app)/settings/profile/actions'
import { useNotify } from '@/hooks/useNotify'

export const useSignOutDevice = () => {
  const t = useTranslations('profile')
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()

  /** Null signs out all devices except this one. */
  const signOut = useCallback(
    (id: string | null) =>
      startTransition(async () => {
        const { error } = await signOutDevice(id)
        if (error) {
          showError(error)
        } else {
          showSuccess(t(id === null ? 'othersSignedOut' : 'deviceSignedOut'))
        }
      }),
    [t, showError, showSuccess]
  )

  return { signOut, isPending }
}
