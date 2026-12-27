'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { setUp } from '@/app/setup/actions'
import PasswordField from '@/components/auth/PasswordField'
import { PASSWORD_MIN_LENGTH } from '@/constants/auth'
import { useAuthForm } from '@/hooks/auth/useAuthForm'

const SetupForm = () => {
  const t = useTranslations('auth')
  const { state, formAction, isPending, values, handleChange } =
    useAuthForm(setUp)

  return (
    <Stack component='form' action={formAction} noValidate spacing={2}>
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      <TextField
        name='name'
        label={t('name')}
        autoComplete='name'
        required
        fullWidth
        value={values.name}
        onChange={handleChange}
        error={Boolean(state.fieldErrors?.name)}
        helperText={state.fieldErrors?.name}
      />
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
        autoComplete='new-password'
        error={state.fieldErrors?.password}
        helperText={t('passwordHelp', { min: PASSWORD_MIN_LENGTH })}
      />
      <Button type='submit' variant='contained' loading={isPending}>
        {t('createAccount')}
      </Button>
    </Stack>
  )
}

export default SetupForm
