import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { sendUpdateCheck } from '@/lib/api/client'

export const useUpdateCheck = (waitMs: number) => {
  const t = useTranslations('updates')
  const router = useRouter()
  const { showError, showInfo, closeMessage } = useNotify()
  const [isChecking, startTransition] = useTransition()
  const errorText = useRef<string | null>(null)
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
      if (errorText.current) {
        closeMessage(errorText.current)
        errorText.current = null
      }
      const { hasUpdate, version, failure } = await sendUpdateCheck().catch(
        () => ({ hasUpdate: false, version: '', failure: 'noServer' as const })
      )
      if (failure) {
        errorText.current = t(`checkFailure.${failure}`)
        showError(errorText.current)
      } else if (!hasUpdate) {
        showInfo(t('nothingNew', { version }))
      }
      router.refresh()
    })

  return { check, isChecking, isWaiting }
}
