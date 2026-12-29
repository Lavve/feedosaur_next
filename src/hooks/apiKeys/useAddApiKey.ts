import { type SyntheticEvent, useState, useTransition } from 'react'
import { submitApiKey } from '@/app/(app)/settings/api/actions'
import type { AddApiKeyResult, ApiKeyDraft } from '@/types/apiKeys'

export const useAddApiKey = () => {
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<AddApiKeyResult>({})
  const [values, setValues] = useState<ApiKeyDraft>({
    name: '',
    access: 'read',
    currentPassword: '',
  })
  const canSave = values.name.trim() !== '' && values.currentPassword !== ''

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    // Enter also works when the button is disabled
    if (canSave) {
      startTransition(async () => setResult(await submitApiKey(values)))
    }
  }

  return {
    values,
    errors: result.errors,
    apiKey: result.key,
    isPending,
    canSave,
    change: (changes: Partial<ApiKeyDraft>) =>
      setValues(current => ({ ...current, ...changes })),
    handleSubmit,
  }
}
