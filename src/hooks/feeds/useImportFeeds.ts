import {
  type ChangeEvent,
  startTransition,
  useActionState,
  useRef,
} from 'react'
import { importFeeds } from '@/app/(app)/(feeds)/feeds/actions'

export const useImportFeeds = () => {
  const [state, runImport, isPending] = useActionState(importFeeds, {})
  const inputRef = useRef<HTMLInputElement>(null)

  const chooseFile = () => inputRef.current?.click()

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    const formData = new FormData()
    formData.set('file', file)
    // Lets the user choose the same file again
    event.target.value = ''
    startTransition(() => runImport(formData))
  }

  return { state, isPending, inputRef, chooseFile, handleFileChange }
}
