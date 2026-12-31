import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { turnOffUserTwoStep } from '@/app/(app)/settings/users/actions'
import { useNotify } from '@/hooks/useNotify'

export const useTurnOffTwoStep = (userId: number) => {
  const t = useTranslations('twoStep')
  const { showError, showSuccess } = useNotify()
  const [isAsking, setIsAsking] = useState(false)
  const [isPending, startTransition] = useTransition()

  const confirm = () =>
    startTransition(async () => {
      const { error } = await turnOffUserTwoStep(userId)
      setIsAsking(false)
      if (error) {
        showError(error)
      } else {
        showSuccess(t('turnedOff'))
      }
    })

  return {
    isAsking,
    isPending,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    confirm,
  }
}
