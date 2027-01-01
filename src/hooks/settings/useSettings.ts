import { useRouter } from 'next/navigation'
import { startTransition, useEffect, useState } from 'react'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'

export const useSettings = <T extends object>(
  initialSettings: T,
  send: (changes: Partial<T>) => Promise<unknown>
) => {
  const { showSaved, showSaveFailed } = useSaveMessages()
  const router = useRouter()
  const [settings, setSettings] = useState(initialSettings)
  const [hasNewLanguage, setHasNewLanguage] = useState(false)

  useEffect(() => {
    if (hasNewLanguage) {
      setHasNewLanguage(false)
      showSaved()
    }
  }, [hasNewLanguage, showSaved])

  const changeSettings = async (changes: Partial<T>) => {
    const previous = settings
    setSettings({ ...settings, ...changes })
    try {
      await send(changes)
      if ('language' in changes) {
        // Takes effect together with the new texts, so that the message has them
        startTransition(() => {
          router.refresh()
          setHasNewLanguage(true)
        })
      } else {
        showSaved()
        router.refresh()
      }
    } catch {
      setSettings(previous)
      showSaveFailed()
    }
  }

  return { settings, changeSettings }
}
