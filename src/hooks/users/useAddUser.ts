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
  const [isAsking, setIsAsking] = useState(false)
  const canSave = values.name.trim() !== '' && values.email.trim() !== ''

  const confirm = () =>
    startTransition(async () => {
      const answer = await submitUser(values)
      setIsAsking(false)
      setResult(answer)
    })

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    // Enter also works when the button is disabled
    if (!canSave) {
      return
    }
    if (values.role === 'admin') {
      setIsAsking(true)
    } else {
      confirm()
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
    isAsking,
    cancel: () => setIsAsking(false),
    confirm,
  }
}
