'use client'

import { BadgeOutlined, PersonOutlined } from '@mui/icons-material'
import { Alert, Box, Button, List, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import DetailRow from '@/components/settings/DetailRow'
import SettingGroup from '@/components/settings/SettingGroup'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { USER_NAME_MAX_LENGTH } from '@/constants/auth'
import { useProfileForm } from '@/hooks/profile/useProfileForm'
import type { ProfileFormProps } from '@/types/components'

const ProfileForm = ({ user }: ProfileFormProps) => {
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
    needsPassword,
    handleChange,
    handleSubmit,
  } = useProfileForm(user)

  return (
    <SettingGroup
      icon={<PersonOutlined />}
      title={t('account')}
      action={
        !isOpen && (
          <Button variant='outlined' onClick={open}>
            {t('changeAccount')}
          </Button>
        )
      }
    >
      {isOpen ? (
        <Stack
          component='form'
          onSubmit={handleSubmit}
          noValidate
          spacing={2.5}
        >
          {errors.form && <Alert severity='error'>{errors.form}</Alert>}
          <LimitedTextField
            name='name'
            autoFocus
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
              {t('save')}
            </Button>
          </Box>
        </Stack>
      ) : (
        <List disablePadding>
          <DetailRow
            icon={<BadgeOutlined />}
            title={user.name}
            text={user.email}
          />
        </List>
      )}
    </SettingGroup>
  )
}

export default ProfileForm
