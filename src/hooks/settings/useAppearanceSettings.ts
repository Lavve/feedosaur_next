import { useRouter } from 'next/navigation'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import { sendSettings } from '@/lib/api/client'
import { useAppearance } from '@/providers/AppearanceProvider'
import type { Appearance } from '@/types/theme'

export const useAppearanceSettings = () => {
  const router = useRouter()
  const { showSaved, showSaveFailed } = useSaveMessages()
  const { appearance, setAppearance } = useAppearance()

  const changeAppearance = async (changes: Partial<Appearance>) => {
    setAppearance({ ...appearance, ...changes })
    try {
      await sendSettings(changes)
      showSaved()
      router.refresh()
    } catch {
      setAppearance(appearance)
      showSaveFailed()
    }
  }

  return { appearance, changeAppearance }
}
