import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'
import { useState } from 'react'

/** Saves every change at once, and takes it back if the server cannot. */
export const useSettings = <T extends object>(
  initialSettings: T,
  send: (changes: Partial<T>) => Promise<unknown>
) => {
  const t = useTranslations('settings')
  const { enqueueSnackbar } = useSnackbar()
  const [settings, setSettings] = useState(initialSettings)

  const changeSettings = async (changes: Partial<T>) => {
    const previous = settings
    setSettings({ ...settings, ...changes })
    try {
      await send(changes)
    } catch {
      setSettings(previous)
      enqueueSnackbar(t('saveFailed'), { variant: 'error' })
    }
  }

  return { settings, changeSettings }
}
