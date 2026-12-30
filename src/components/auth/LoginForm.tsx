'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { signIn } from '@/app/login/actions'
import PasswordField from '@/components/auth/PasswordField'
import { useAuthForm } from '@/hooks/auth/useAuthForm'
import type { LoginFormProps } from '@/types/components'

const LoginForm = ({ sharedAddress }: LoginFormProps) => {
  const t = useTranslations('auth')
  const { state, formAction, isPending, values, handleChange } =
    useAuthForm(signIn)

  return (
    <Stack component='form' action={formAction} noValidate spacing={2}>
      <input type='hidden' name='url' value={sharedAddress} />
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      <TextField
        name='email'
        label={t('email')}
        type='email'
        autoComplete='username'
        required
        fullWidth
        value={values.email}
        onChange={handleChange}
        error={Boolean(state.fieldErrors?.email)}
        helperText={state.fieldErrors?.email}
      />
      <PasswordField
        autoComplete='current-password'
        error={state.fieldErrors?.password}
      />
      <Button type='submit' variant='contained' loading={isPending}>
        {t('signIn')}
      </Button>
    </Stack>
  )
}

export default LoginForm
