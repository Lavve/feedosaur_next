import { useState } from 'react'
import { DEFAULT_TEXT_SIZE } from '@/constants/textSize'
import { DEFAULT_APPEARANCE } from '@/constants/userSettings'
import { useAppearanceSettings } from '@/hooks/settings/useAppearanceSettings'
import { useTextSize } from '@/hooks/settings/useTextSize'
import type { TextSize } from '@/types/theme'
import { hasValues } from '@/utils/hasValues'

export const useResetAppearance = (initialSize: TextSize) => {
  const { appearance, ...settings } = useAppearanceSettings()
  const { textSize, saveTextSize } = useTextSize(initialSize)
  const [resetCount, setResetCount] = useState(0)

  const reset = async () => {
    if (await settings.changeAppearance(DEFAULT_APPEARANCE)) {
      saveTextSize(DEFAULT_TEXT_SIZE)
      setResetCount(count => count + 1)
    }
  }

  return {
    ...settings,
    appearance,
    textSize,
    saveTextSize,
    isDefault:
      hasValues(appearance, DEFAULT_APPEARANCE) &&
      hasValues(textSize, DEFAULT_TEXT_SIZE),
    reset,
    resetCount,
  }
}
