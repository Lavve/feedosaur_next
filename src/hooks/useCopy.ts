import { useRef } from 'react'
import { useNotify } from '@/hooks/useNotify'

/** Copies the text of a field. */
export const useCopy = (doneText: string) => {
  const { showSuccess } = useNotify()
  const inputRef = useRef<HTMLInputElement>(null)

  const copy = async () => {
    const input = inputRef.current
    if (!input) {
      return
    }
    input.select()
    try {
      await navigator.clipboard.writeText(input.value)
    } catch {
      // The clipboard needs HTTPS, which many do not have at home. The text is
      // still selected, so it can be copied by hand if this fails too
      if (!document.execCommand('copy')) {
        return
      }
    }
    showSuccess(doneText)
  }

  return { inputRef, copy }
}
