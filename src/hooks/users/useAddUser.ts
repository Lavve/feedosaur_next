import { type SyntheticEvent, useState, useTransition } from 'react'
import { submitUser } from '@/app/(app)/settings/users/actions'
import type { AddUserResult, UserDraft } from '@/types/users'

export const useAddUser = () => {
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<AddUserResult>({})
  const [values, setValues] = useState<UserDraft>({
    name: '',
    email: '',
    role: 'user',
  })
  const canSave = values.name.trim() !== '' && values.email.trim() !== ''

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    // Enter also works when the button is disabled
    if (canSave) {
      startTransition(async () => setResult(await submitUser(values)))
    }
  }

  return {
    values,
    errors: result.errors,
    token: result.token,
    isPending,
    canSave,
    change: (changes: Partial<UserDraft>) =>
      setValues(current => ({ ...current, ...changes })),
    handleSubmit,
  }
}
