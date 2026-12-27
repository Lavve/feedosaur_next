'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { USER_NAME_MAX_LENGTH } from '@/constants/auth'
import { useProfileForm } from '@/hooks/profile/useProfileForm'
import type { ProfileFormProps } from '@/types/components'

const ProfileForm = ({ user }: ProfileFormProps) => {
  const t = useTranslations('profile')
  const tAuth = useTranslations('auth')
  const {
    values,
    errors,
    isPending,
    canSave,
    needsPassword,
    handleChange,
    handleSubmit,
  } = useProfileForm(user)

  return (
    <Stack component='form' onSubmit={handleSubmit} noValidate spacing={2.5}>
      {errors.form && <Alert severity='error'>{errors.form}</Alert>}
      <LimitedTextField
        name='name'
        label={tAuth('name')}
        autoComplete='name'
        value={values.name}
        maxLength={USER_NAME_MAX_LENGTH}
        onChange={handleChange}
        error={Boolean(errors.name)}
        helperText={errors.name}
      />
      <TextField
        name='email'
        label={tAuth('email')}
        type='email'
        autoComplete='username'
        value={values.email}
        onChange={handleChange}
        error={Boolean(errors.email)}
        helperText={errors.email}
      />
      {needsPassword && (
        <PasswordField
          name='currentPassword'
          label={t('currentPassword')}
          autoComplete='current-password'
          value={values.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
          helperText={t('emailNeedsPassword')}
        />
      )}
      <Button
        type='submit'
        variant='contained'
        loading={isPending}
        disabled={!canSave}
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('save')}
      </Button>
    </Stack>
  )
}

export default ProfileForm
