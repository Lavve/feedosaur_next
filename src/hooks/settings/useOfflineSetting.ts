import { useTranslations } from 'next-intl'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useNotify } from '@/hooks/useNotify'
import {
  getOfflineSupport,
  isOfflineOn,
  removeOffline,
  turnOnOffline,
} from '@/utils/offlineArticles'

const subscribe = () => () => {}

export const useOfflineSetting = () => {
  const t = useTranslations('settings')
  const { showError, showSuccess } = useNotify()
  const support = useSyncExternalStore(subscribe, getOfflineSupport, () => null)
  const [isOn, setIsOn] = useState(false)
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    isOfflineOn().then(setIsOn, () => undefined)
  }, [])

  const turnOff = async () => {
    setIsOn(false)
    await removeOffline()
  }

  const turnOn = async () => {
    setIsOn(true)
    setIsPending(true)
    // Without an answer the browser may still remove them when it needs space
    navigator.storage?.persist?.().catch(() => undefined)
    try {
      showSuccess(t('offlineReady', { count: await turnOnOffline() }))
    } catch {
      setIsOn(false)
      showError(t('offlineFailed'))
    } finally {
      setIsPending(false)
    }
  }

  return {
    support,
    isOn,
    isPending,
    turnOff,
    change: (next: boolean) => (next ? turnOn() : turnOff()),
  }
}
