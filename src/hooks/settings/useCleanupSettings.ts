import { useState } from 'react'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import { useSettings } from '@/hooks/settings/useSettings'
import { fetchCleanupPreview, sendCleanupSettings } from '@/lib/api/client'
import type { CleanupSettings } from '@/types/cleanup'

type Key = keyof CleanupSettings

type Question = { key: Key; value: number; removed: number }

const isLess = (
  value: number | null,
  current: number | null
): value is number => value !== null && (current === null || value < current)

/** Asks first when more is going to be removed than before. */
export const useCleanupSettings = (initialSettings: CleanupSettings) => {
  const { settings, changeSettings } = useSettings(
    initialSettings,
    sendCleanupSettings
  )
  const { showSaveFailed } = useSaveMessages()
  const [isCounting, setIsCounting] = useState(false)
  const [isAsking, setIsAsking] = useState(false)
  const [asked, setAsked] = useState<Question | null>(null)

  const ask = async (key: Key, value: number) => {
    setIsCounting(true)
    try {
      const { articles, backups } = await fetchCleanupPreview(key, value)
      const removed = key === 'keptBackups' ? backups : articles
      setAsked({ key, value, removed })
      setIsAsking(true)
    } catch {
      showSaveFailed()
    } finally {
      setIsCounting(false)
    }
  }

  const change = (key: Key, value: number | null) => {
    if (isCounting) {
      return
    }
    if (isLess(value, settings[key])) {
      ask(key, value)
    } else {
      changeSettings({ [key]: value })
    }
  }

  const confirm = () => {
    setIsAsking(false)
    if (asked) {
      changeSettings({ [asked.key]: asked.value })
    }
  }

  return {
    settings,
    change,
    asked,
    isAsking,
    cancel: () => setIsAsking(false),
    confirm,
  }
}
