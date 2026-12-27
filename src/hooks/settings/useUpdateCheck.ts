import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState, useTransition } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { sendUpdateCheck } from '@/lib/api/client'

export const useUpdateCheck = (waitMs: number) => {
  const t = useTranslations('updates')
  const router = useRouter()
  const { showError, showInfo, closeMessage } = useNotify()
  const [isChecking, startTransition] = useTransition()
  const [isWaiting, setIsWaiting] = useState(waitMs > 0)

  useEffect(() => {
    setIsWaiting(waitMs > 0)
    if (waitMs > 0) {
      const timer = setTimeout(() => setIsWaiting(false), waitMs)
      return () => clearTimeout(timer)
    }
  }, [waitMs])

  const check = () =>
    startTransition(async () => {
      try {
        const { hasUpdate, version } = await sendUpdateCheck()
        closeMessage(t('checkFailed'))
        if (!hasUpdate) {
          showInfo(t('nothingNew', { version }))
        }
      } catch {
        showError(t('checkFailed'))
      }
      router.refresh()
    })

  return { check, isChecking, isWaiting }
}
