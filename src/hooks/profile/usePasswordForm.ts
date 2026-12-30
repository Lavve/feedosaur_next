import { useTranslations } from 'next-intl'
import {
  type ChangeEvent,
  type SyntheticEvent,
  useState,
  useTransition,
} from 'react'
import { changePassword } from '@/app/(app)/settings/profile/actions'
import { useNotify } from '@/hooks/useNotify'
import type { PasswordDraft, PasswordErrors } from '@/types/auth'

const EMPTY: PasswordDraft = { currentPassword: '', newPassword: '' }

export const usePasswordForm = () => {
  const t = useTranslations('profile')
  const { showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [values, setValues] = useState(EMPTY)
  const [isOpen, setIsOpen] = useState(false)
  const canSave = values.currentPassword !== '' && values.newPassword !== ''

  const close = () => {
    setIsOpen(false)
    setErrors({})
    setValues(EMPTY)
  }

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    setValues(current => ({ ...current, [target.name]: target.value }))

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    // Enter also works when the button is disabled
    if (!canSave) {
      return
    }
    startTransition(async () => {
      const result = await changePassword(values)
      setErrors(result)
      if (Object.values(result).some(Boolean)) {
        return
      }
      close()
      showSuccess(t('passwordChanged'))
    })
  }

  return {
    isOpen,
    open: () => setIsOpen(true),
    close,
    values,
    errors,
    isPending,
    canSave,
    handleChange,
    handleSubmit,
  }
}
