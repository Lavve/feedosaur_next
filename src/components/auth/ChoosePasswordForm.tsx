'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { choosePassword } from '@/app/invite/[token]/actions'
import PasswordField from '@/components/auth/PasswordField'
import { PASSWORD_MIN_LENGTH } from '@/constants/auth'
import { useAuthForm } from '@/hooks/auth/useAuthForm'
import type { ChoosePasswordFormProps } from '@/types/components'

const ChoosePasswordForm = ({ token, email }: ChoosePasswordFormProps) => {
  const t = useTranslations('auth')
  const { state, formAction, isPending } = useAuthForm(
    choosePassword.bind(null, token)
  )
  return (
    <Stack component='form' action={formAction} noValidate spacing={2}>
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      {/* Shown, since it is what the user signs in with later */}
      <TextField
        name='email'
        label={t('email')}
        autoComplete='username'
        value={email}
        fullWidth
        slotProps={{ input: { readOnly: true } }}
      />
      <PasswordField
        autoComplete='new-password'
        error={state.fieldErrors?.password}
        helperText={t('passwordHelp', { min: PASSWORD_MIN_LENGTH })}
      />
      <Button type='submit' variant='contained' loading={isPending}>
        {t('saveAndSignIn')}
      </Button>
    </Stack>
  )
}

export default ChoosePasswordForm
