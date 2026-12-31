'use client'

import { LockOutlined } from '@mui/icons-material'
import { Alert, Box, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import SettingGroup from '@/components/settings/SettingGroup'
import { PASSWORD_MIN_LENGTH } from '@/constants/auth'
import { usePasswordForm } from '@/hooks/profile/usePasswordForm'
import type { PasswordFormProps } from '@/types/components'

const PasswordForm = ({ email }: PasswordFormProps) => {
  const t = useTranslations('profile')
  const tAuth = useTranslations('auth')
  const tCommon = useTranslations('common')
  const {
    isOpen,
    open,
    close,
    values,
    errors,
    isPending,
    canSave,
    handleChange,
    handleSubmit,
  } = usePasswordForm()

  return (
    <SettingGroup
      icon={<LockOutlined />}
      title={t('password')}
      text={t('changePasswordHelp')}
      action={
        !isOpen && (
          <Button variant='outlined' onClick={open}>
            {t('changePassword')}
          </Button>
        )
      }
    >
      {isOpen && (
        <Stack
          component='form'
          onSubmit={handleSubmit}
          noValidate
          sx={{ gap: 2.5 }}
        >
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
            autoFocus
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
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button onClick={close} disabled={isPending}>
              {tCommon('cancel')}
            </Button>
            <Button
              type='submit'
              variant='contained'
              loading={isPending}
              disabled={!canSave}
            >
              {t('changePassword')}
            </Button>
          </Box>
        </Stack>
      )}
    </SettingGroup>
  )
}

export default PasswordForm
