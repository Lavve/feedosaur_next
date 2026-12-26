import { useTranslations } from 'next-intl'
import {
  type ChangeEvent,
  type SyntheticEvent,
  useState,
  useTransition,
} from 'react'
import { saveProfile } from '@/app/(app)/settings/profile/actions'
import { useNotify } from '@/hooks/useNotify'
import type { ProfileErrors, User } from '@/types/auth'

export const useProfileForm = (user: User) => {
  const t = useTranslations('profile')
  const { showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [values, setValues] = useState({
    name: user.name,
    email: user.email,
    currentPassword: '',
  })

  const name = values.name.trim()
  const email = values.email.trim()
  const needsPassword = email !== user.email
  const canSave =
    (name !== user.name || needsPassword) &&
    name !== '' &&
    email !== '' &&
    (!needsPassword || values.currentPassword !== '')

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({ ...current, [target.name]: target.value }))

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    // Enter also works when the button is disabled
    if (!canSave) {
      return
    }
    startTransition(async () => {
      const result = await saveProfile(values)
      setErrors(result)
      if (Object.values(result).some(Boolean)) {
        return
      }
      setValues({ name, email, currentPassword: '' })
      showSuccess(t('saved'))
    })
  }

  return {
    values,
    errors,
    isPending,
    canSave,
    needsPassword,
    handleChange,
    handleSubmit,
  }
}
