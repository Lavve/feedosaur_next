import { useTranslations } from 'next-intl'
import {
  type ChangeEvent,
  type SyntheticEvent,
  useState,
  useTransition,
} from 'react'
import {
  createRecoveryCodes,
  turnOffTwoStep,
} from '@/app/(app)/settings/profile/two-step/actions'
import { ROUTES } from '@/constants/routes'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import { useNotify } from '@/hooks/useNotify'
import type { TwoStepErrors } from '@/types/auth'

export const useChangeTwoStep = (onCodes: (codes: string[]) => void) => {
  const t = useTranslations('twoStep')
  const { showSuccess } = useNotify()
  const { goBack } = useAppNavigation()
  const [isPending, startTransition] = useTransition()
  const [change, setChange] = useState<'turnOff' | 'newCodes'>('newCodes')
  const [errors, setErrors] = useState<TwoStepErrors>({})
  const [values, setValues] = useState({ currentPassword: '', code: '' })
  const canSubmit =
    !isPending && values.currentPassword !== '' && values.code.trim() !== ''

  const turnOff = () => {
    setChange('turnOff')
    startTransition(async () => {
      const result = await turnOffTwoStep(values)
      setErrors(result)
      if (!Object.values(result).some(Boolean)) {
        showSuccess(t('turnedOff'))
        goBack(ROUTES.profile)
      }
    })
  }

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    // Enter also works when the button is disabled
    if (!canSubmit) {
      return
    }
    setChange('newCodes')
    startTransition(async () => {
      const result = await createRecoveryCodes(values)
      setErrors(result.errors ?? {})
      if (result.codes) {
        onCodes(result.codes)
      }
    })
  }

  return {
    values,
    errors,
    pending: isPending ? change : null,
    canSubmit,
    handleChange: ({ target }: ChangeEvent<HTMLInputElement>) =>
      setValues(current => ({ ...current, [target.name]: target.value })),
    handleSubmit,
    turnOff,
  }
}
