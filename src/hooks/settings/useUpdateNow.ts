import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { UPDATE_PROGRESS_POLL_MS } from '@/constants/updates'
import { useNotify } from '@/hooks/useNotify'
import { fetchUpdateStatus, sendInstallUpdate } from '@/lib/api/client'
import type { UpdateStatus } from '@/types/updates'

export const useUpdateNow = ({ version, progress }: UpdateStatus) => {
  const t = useTranslations('updates')
  const router = useRouter()
  const { showError } = useNotify()
  const [current, setCurrent] = useState(progress)
  const [isAsking, setIsAsking] = useState(false)
  const isRunning = current === 'running'

  useEffect(() => setCurrent(progress), [progress])

  useEffect(() => {
    if (!isRunning) {
      return
    }
    const check = async () => {
      const status = await fetchUpdateStatus()
      if (status.version !== version) {
        window.location.reload()
      } else if (status.progress !== 'running') {
        setCurrent(status.progress)
        router.refresh()
      }
    }
    // No answer is expected while the server restarts
    const timer = setInterval(
      () => check().catch(() => undefined),
      UPDATE_PROGRESS_POLL_MS
    )
    return () => clearInterval(timer)
  }, [isRunning, version, router])

  const update = async () => {
    setIsAsking(false)
    setCurrent('running')
    try {
      setCurrent((await sendInstallUpdate()).progress)
    } catch {
      setCurrent(progress)
      showError(t('requestFailed'))
    }
  }

  return {
    isAsking,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    update,
    isRunning,
    failure: isRunning ? null : current,
  }
}
