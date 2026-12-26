import { type ChangeEvent, useActionState, useState } from 'react'
import type { AuthFormState } from '@/types/auth'

type AuthAction = (
  previous: AuthFormState,
  formData: FormData
) => Promise<AuthFormState>

export const useAuthForm = (action: AuthAction) => {
  const [state, formAction, isPending] = useActionState(action, {})
  // React clears the form after every submit; these two should survive an error
  const [values, setValues] = useState({ name: '', email: '' })

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setValues(current => ({ ...current, [name]: value }))
  }

  return { state, formAction, isPending, values, handleChange }
}
