import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'

export const useSettings = <T extends object>(
  initialSettings: T,
  send: (changes: Partial<T>) => Promise<unknown>
) => {
  const { showSaved, showSaveFailed } = useSaveMessages()
  const router = useRouter()
  const [settings, setSettings] = useState(initialSettings)

  const changeSettings = async (changes: Partial<T>) => {
    const previous = settings
    setSettings({ ...settings, ...changes })
    try {
      await send(changes)
      showSaved()
      router.refresh()
    } catch {
      setSettings(previous)
      showSaveFailed()
    }
  }

  return { settings, changeSettings }
}
