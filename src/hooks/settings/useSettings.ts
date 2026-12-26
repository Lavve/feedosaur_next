import { useState } from 'react'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'

/** Saves every change at once, and takes it back if the server cannot. */
export const useSettings = <T extends object>(
  initialSettings: T,
  send: (changes: Partial<T>) => Promise<unknown>
) => {
  const { showSaved, showSaveFailed } = useSaveMessages()
  const [settings, setSettings] = useState(initialSettings)

  const changeSettings = async (changes: Partial<T>) => {
    const previous = settings
    setSettings({ ...settings, ...changes })
    try {
      await send(changes)
      showSaved()
    } catch {
      setSettings(previous)
      showSaveFailed()
    }
  }

  return { settings, changeSettings }
}
