import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { UPDATE_PROGRESS_POLL_MS } from '@/constants/updates'
import { useNotify } from '@/hooks/useNotify'
import { fetchUpdateStatus, sendInstallUpdate } from '@/lib/api/client'
import type { UpdateStatus } from '@/types/updates'

export const useUpdateNow = (status: UpdateStatus) => {
  const t = useTranslations('updates')
  const router = useRouter()
  const { showError } = useNotify()
  const [current, setCurrent] = useState(status)
  const [isAsking, setIsAsking] = useState(false)
  const isRunning = current.progress === 'running'
  const { version } = status

  useEffect(() => setCurrent(status), [status])

  useEffect(() => {
    if (!isRunning) {
      return
    }
    const check = async () => {
      const next = await fetchUpdateStatus()
      if (next.version !== version) {
        window.location.reload()
        return
      }
      setCurrent(next)
      if (next.progress !== 'running') {
        router.refresh()
      }
    }
    // The server restarts right after the build, and may not have time to say so
    const showRestart = () =>
      setCurrent(last =>
        last.step === 'building' ? { ...last, step: 'restarting' } : last
      )
    const timer = setInterval(
      () => check().catch(showRestart),
      UPDATE_PROGRESS_POLL_MS
    )
    return () => clearInterval(timer)
  }, [isRunning, version, router])

  const update = async () => {
    setIsAsking(false)
    setCurrent({ version, progress: 'running', step: null, elapsedMs: 0 })
    try {
      setCurrent(await sendInstallUpdate())
    } catch {
      setCurrent(status)
      showError(t('requestFailed'))
    }
  }

  return {
    isAsking,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    update,
    isRunning,
    step: current.step,
    elapsedMs: current.elapsedMs,
    failure: current.progress === 'running' ? null : current.progress,
  }
}
