import { useState } from 'react'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendCleanupSettings } from '@/lib/api/client'
import type { CleanupSettings } from '@/types/cleanup'

type Change = { key: keyof CleanupSettings; value: number | null }

const isLess = (value: number | null, current: number | null) =>
  (value ?? Number.POSITIVE_INFINITY) < (current ?? Number.POSITIVE_INFINITY)

/** Asks first when more is going to be removed than before. */
export const useCleanupSettings = (initialSettings: CleanupSettings) => {
  const { settings, changeSettings } = useSettings(
    initialSettings,
    sendCleanupSettings
  )
  const [isAsking, setIsAsking] = useState(false)
  const [asked, setAsked] = useState<Change | null>(null)

  const save = ({ key, value }: Change) => changeSettings({ [key]: value })

  const change = (key: Change['key'], value: Change['value']) => {
    if (isLess(value, settings[key])) {
      setAsked({ key, value })
      setIsAsking(true)
    } else {
      save({ key, value })
    }
  }

  const confirm = () => {
    setIsAsking(false)
    if (asked) {
      save(asked)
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
