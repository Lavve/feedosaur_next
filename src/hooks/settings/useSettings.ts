import { useSnackbar } from 'notistack'
import { useState } from 'react'
import { sendSettings } from '@/lib/api/client'
import type { UserSettings } from '@/types/userSettings'

/** Saves every change at once, and takes it back if the server cannot. */
export const useSettings = (initialSettings: UserSettings) => {
  const { enqueueSnackbar } = useSnackbar()
  const [settings, setSettings] = useState(initialSettings)

  const changeSettings = async (changes: Partial<UserSettings>) => {
    const previous = settings
    setSettings({ ...settings, ...changes })
    try {
      await sendSettings(changes)
    } catch {
      setSettings(previous)
      enqueueSnackbar('Could not save the setting', { variant: 'error' })
    }
  }

  return { settings, changeSettings }
}
