import { useState, useTransition } from 'react'
import { saveUserAccess } from '@/app/(app)/settings/users/actions'
import { useNotify } from '@/hooks/useNotify'
import type { ManagedUser, UserChanges } from '@/types/users'

export const useUserAccess = ({ id, role, isDisabled }: ManagedUser) => {
  const { showError } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [values, setValues] = useState<UserChanges>({ role, isDisabled })

  /** Goes back to the list, and returns only when something is wrong. */
  const save = () =>
    startTransition(async () => {
      const { error } = await saveUserAccess(id, values)
      showError(error)
    })

  return {
    values,
    isPending,
    hasChanges: values.role !== role || values.isDisabled !== isDisabled,
    change: (changes: Partial<UserChanges>) =>
      setValues(current => ({ ...current, ...changes })),
    save,
  }
}
