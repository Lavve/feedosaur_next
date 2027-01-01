import { useState } from 'react'
import { DEFAULT_MESSAGE_PLACE } from '@/constants/messagePlace'
import { DEFAULT_TEXT_SIZE } from '@/constants/textSize'
import { DEFAULT_APPEARANCE } from '@/constants/userSettings'
import { useAppearanceSettings } from '@/hooks/settings/useAppearanceSettings'
import { useMessagePlaceSettings } from '@/hooks/settings/useMessagePlaceSettings'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import { useTextSize } from '@/hooks/settings/useTextSize'
import type { TextSize } from '@/types/theme'
import { hasValues } from '@/utils/hasValues'

export const useResetAppearance = (initialSize: TextSize) => {
  const { appearance, ...settings } = useAppearanceSettings()
  const { textSize, saveTextSize } = useTextSize(initialSize)
  const { place, savePlace, changePlace } = useMessagePlaceSettings()
  const { showSaved } = useSaveMessages()
  const [resetCount, setResetCount] = useState(0)

  const reset = async () => {
    // First, so that the message about the reset is shown in the right place
    savePlace(DEFAULT_MESSAGE_PLACE)
    if (await settings.changeAppearance(DEFAULT_APPEARANCE)) {
      saveTextSize(DEFAULT_TEXT_SIZE)
      setResetCount(count => count + 1)
      showSaved()
    } else {
      savePlace(place)
    }
  }

  return {
    ...settings,
    appearance,
    textSize,
    saveTextSize,
    place,
    changePlace,
    isDefault:
      hasValues(appearance, DEFAULT_APPEARANCE) &&
      hasValues(textSize, DEFAULT_TEXT_SIZE) &&
      hasValues(place, DEFAULT_MESSAGE_PLACE),
    reset,
    resetCount,
  }
}
