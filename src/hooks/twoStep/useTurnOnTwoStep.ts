import {
  type ChangeEvent,
  type SyntheticEvent,
  useState,
  useTransition,
} from 'react'
import {
  confirmTwoStep,
  startTwoStep,
} from '@/app/(app)/settings/profile/two-step/actions'
import type { TwoStepErrors, TwoStepSetup } from '@/types/auth'

export const useTurnOnTwoStep = (onCodes: (codes: string[]) => void) => {
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<TwoStepErrors>({})
  const [setup, setSetup] = useState<TwoStepSetup>()
  const [values, setValues] = useState({ currentPassword: '', code: '' })
  const canSubmit = setup
    ? values.code.trim() !== ''
    : values.currentPassword !== ''

  const submit = async () => {
    if (!setup) {
      const result = await startTwoStep(values.currentPassword)
      setErrors(result.errors ?? {})
      setSetup(result.setup)
      return
    }
    const result = await confirmTwoStep({ ...values, secret: setup.secret })
    setErrors(result.errors ?? {})
    if (result.codes) {
      onCodes(result.codes)
    }
  }

  return {
    values,
    errors,
    setup,
    isPending,
    canSubmit,
    handleChange: ({ target }: ChangeEvent<HTMLInputElement>) =>
      setValues(current => ({ ...current, [target.name]: target.value })),
    handleSubmit: (event: SyntheticEvent) => {
      event.preventDefault()
      // Enter also works when the button is disabled
      if (canSubmit) {
        startTransition(submit)
      }
    },
  }
}
