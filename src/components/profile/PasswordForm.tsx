'use client'

import { Alert, Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import { PASSWORD_MIN_LENGTH } from '@/constants/auth'
import { usePasswordForm } from '@/hooks/profile/usePasswordForm'
import type { PasswordFormProps } from '@/types/components'

const PasswordForm = ({ email }: PasswordFormProps) => {
  const t = useTranslations('profile')
  const tAuth = useTranslations('auth')
  const { values, errors, isPending, canSave, handleChange, handleSubmit } =
    usePasswordForm()

  return (
    <Stack component='form' onSubmit={handleSubmit} noValidate spacing={2.5}>
      <Typography component='h2' variant='h6'>
        {t('changePassword')}
      </Typography>
      {errors.form && <Alert severity='error'>{errors.form}</Alert>}
      {/* Tells password managers which account it is */}
      <input
        type='text'
        name='username'
        autoComplete='username'
        value={email}
        readOnly
        hidden
      />
      <PasswordField
        name='currentPassword'
        label={t('currentPassword')}
        autoComplete='current-password'
        value={values.currentPassword}
        onChange={handleChange}
        error={errors.currentPassword}
      />
      <PasswordField
        name='newPassword'
        label={t('newPassword')}
        autoComplete='new-password'
        value={values.newPassword}
        onChange={handleChange}
        error={errors.newPassword}
        helperText={tAuth('passwordHelp', { min: PASSWORD_MIN_LENGTH })}
      />
      <Typography variant='body2' color='secondary'>
        {t('changePasswordHelp')}
      </Typography>
      <Button
        type='submit'
        variant='contained'
        loading={isPending}
        disabled={!canSave}
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('changePassword')}
      </Button>
    </Stack>
  )
}

export default PasswordForm
