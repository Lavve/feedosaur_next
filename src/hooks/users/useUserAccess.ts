import { useState, useTransition } from 'react'
import { saveUserAccess } from '@/app/(app)/settings/users/actions'
import { useNotify } from '@/hooks/useNotify'
import type { ManagedUser, UserChanges } from '@/types/users'

type Question = 'admin' | 'disable'

export const useUserAccess = ({ id, role, isDisabled }: ManagedUser) => {
  const { showError } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [values, setValues] = useState<UserChanges>({ role, isDisabled })
  const [question, setQuestion] = useState<Question | null>(null)
  const getsAdmin = values.role === 'admin' && role !== 'admin'
  const getsDisabled = values.isDisabled && !isDisabled

  const send = () =>
    startTransition(async () => {
      const { error } = await saveUserAccess(id, values)
      setQuestion(null)
      showError(error)
    })

  const save = () => {
    if (getsAdmin) {
      setQuestion('admin')
    } else if (getsDisabled) {
      setQuestion('disable')
    } else {
      send()
    }
  }

  const confirm = () => {
    if (question === 'admin' && getsDisabled) {
      setQuestion('disable')
    } else {
      send()
    }
  }

  return {
    values,
    isPending,
    hasChanges: values.role !== role || values.isDisabled !== isDisabled,
    change: (changes: Partial<UserChanges>) =>
      setValues(current => ({ ...current, ...changes })),
    save,
    question,
    cancel: () => setQuestion(null),
    confirm,
  }
}
