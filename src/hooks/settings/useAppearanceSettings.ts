import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import { sendSettings } from '@/lib/api/client'
import { useAppearance } from '@/providers/AppearanceProvider'
import type { Appearance } from '@/types/theme'
import { hasValues } from '@/utils/hasValues'

export const useAppearanceSettings = () => {
  const router = useRouter()
  const { showSaved, showSaveFailed } = useSaveMessages()
  const { appearance, setAppearance } = useAppearance()
  const saved = useRef(appearance)

  const previewAppearance = (changes: Partial<Appearance>) =>
    setAppearance({ ...appearance, ...changes })

  /** Tells if it is saved. */
  const changeAppearance = async (changes: Partial<Appearance>) => {
    const next = { ...appearance, ...changes }
    setAppearance(next)
    if (hasValues(saved.current, changes)) {
      return true
    }
    try {
      await sendSettings(changes)
      saved.current = next
      showSaved()
      router.refresh()
      return true
    } catch {
      setAppearance(saved.current)
      showSaveFailed()
      return false
    }
  }

  return { appearance, previewAppearance, changeAppearance }
}
