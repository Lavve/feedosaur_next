import { useTranslations } from 'next-intl'
import { useCallback, useState, useTransition } from 'react'
import { signOutDevice } from '@/app/(app)/settings/profile/actions'
import { useNotify } from '@/hooks/useNotify'
import type { Device } from '@/types/auth'

/** Null means all devices except this one. */
export const useSignOutDevice = () => {
  const t = useTranslations('profile')
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [isAsking, setIsAsking] = useState(false)
  const [device, setDevice] = useState<Device | null>(null)

  const ask = useCallback((chosen: Device | null) => {
    setDevice(chosen)
    setIsAsking(true)
  }, [])

  const confirm = () =>
    startTransition(async () => {
      const { error } = await signOutDevice(device?.id ?? null)
      setIsAsking(false)
      if (error) {
        showError(error)
      } else {
        showSuccess(t(device ? 'deviceSignedOut' : 'othersSignedOut'))
      }
    })

  return {
    device,
    isAsking,
    isPending,
    ask,
    cancel: () => setIsAsking(false),
    confirm,
  }
}
