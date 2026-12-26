import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'
import { useState } from 'react'
import { sendSettings } from '@/lib/api/client'
import type { UserSettings } from '@/types/userSettings'

/** Saves every change at once, and takes it back if the server cannot. */
export const useSettings = (initialSettings: UserSettings) => {
  const t = useTranslations('settings')
  const { enqueueSnackbar } = useSnackbar()
  const [settings, setSettings] = useState(initialSettings)

  const changeSettings = async (changes: Partial<UserSettings>) => {
    const previous = settings
    setSettings({ ...settings, ...changes })
    try {
      await sendSettings(changes)
    } catch {
      setSettings(previous)
      enqueueSnackbar(t('saveFailed'), { variant: 'error' })
    }
  }

  return { settings, changeSettings }
}
