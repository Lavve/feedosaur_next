import { useState, useTransition } from 'react'
import { saveUserAccess } from '@/app/(app)/settings/users/actions'
import { useNotify } from '@/hooks/useNotify'
import type { ManagedUser, UserChanges } from '@/types/users'

export const useUserAccess = ({ id, role, isDisabled }: ManagedUser) => {
  const { showError } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [values, setValues] = useState<UserChanges>({ role, isDisabled })

  const [isAsking, setIsAsking] = useState(false)

  const confirm = () =>
    startTransition(async () => {
      const { error } = await saveUserAccess(id, values)
      setIsAsking(false)
      showError(error)
    })

  const save = () => {
    if (values.isDisabled && !isDisabled) {
      setIsAsking(true)
    } else {
      confirm()
    }
  }

  return {
    values,
    isPending,
    hasChanges: values.role !== role || values.isDisabled !== isDisabled,
    change: (changes: Partial<UserChanges>) =>
      setValues(current => ({ ...current, ...changes })),
    save,
    isAsking,
    cancel: () => setIsAsking(false),
    confirm,
  }
}
