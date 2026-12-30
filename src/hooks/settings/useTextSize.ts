import { useState } from 'react'
import { TEXT_SIZE_VARIABLE } from '@/constants/theme'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import type { TextSize } from '@/types/theme'
import { hasValues } from '@/utils/hasValues'
import { createTextSizeCookie, getTextSizeStyle } from '@/utils/textSize'

const showTextSize = (size: TextSize) => {
  const style = getTextSizeStyle(size)
  const { style: root } = document.documentElement
  root.fontSize = style.fontSize
  root.setProperty(TEXT_SIZE_VARIABLE, style[TEXT_SIZE_VARIABLE])
}

export const useTextSize = (initialSize: TextSize) => {
  const [textSize, setTextSize] = useState(initialSize)
  const { showSaved } = useSaveMessages()

  const saveTextSize = (changes: Partial<TextSize>) => {
    if (hasValues(textSize, changes)) {
      return
    }
    const size = { ...textSize, ...changes }
    setTextSize(size)
    showTextSize(size)
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API needs HTTPS, which many do not have at home
    document.cookie = createTextSizeCookie(size)
    showSaved()
  }

  return { textSize, saveTextSize }
}
