'use client'

import { Button, Stack, TextField, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import BackLink from '@/components/ui/BackLink'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import MakeAdminDialog from '@/components/users/MakeAdminDialog'
import PasswordLink from '@/components/users/PasswordLink'
import RoleField from '@/components/users/RoleField'
import { USER_NAME_MAX_LENGTH } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { useAddUser } from '@/hooks/users/useAddUser'

const AddUserForm = () => {
  const t = useTranslations('users')
  const tAuth = useTranslations('auth')
  const {
    values,
    errors,
    token,
    isPending,
    canSave,
    change,
    handleSubmit,
    isAsking,
    cancel,
    confirm,
  } = useAddUser()
  if (token) {
    return (
      <Stack spacing={2}>
        <PasswordLink token={token} name={values.name.trim()} />
        <FormActions>
          <Button component={BackLink} href={ROUTES.users} variant='contained'>
            {t('done')}
          </Button>
        </FormActions>
      </Stack>
    )
  }

  return (
    <Stack component='form' onSubmit={handleSubmit} noValidate spacing={2.5}>
      <Typography variant='body2' color='secondary'>
        {t('newHelp')}
      </Typography>
      <LimitedTextField
        label={tAuth('name')}
        autoComplete='off'
        value={values.name}
        maxLength={USER_NAME_MAX_LENGTH}
        onChange={({ target }) => change({ name: target.value })}
        error={Boolean(errors?.name)}
        helperText={errors?.name}
      />
      <TextField
        label={tAuth('email')}
        type='email'
        autoComplete='off'
        value={values.email}
        onChange={({ target }) => change({ email: target.value })}
        error={Boolean(errors?.email)}
        helperText={errors?.email ?? t('emailHelp')}
      />
      <RoleField value={values.role} onChange={role => change({ role })} />
      <FormActions error={errors?.form}>
        <Button
          type='submit'
          variant='contained'
          loading={isPending}
          disabled={!canSave}
        >
          {t('newTitle')}
        </Button>
      </FormActions>
      <MakeAdminDialog
        isOpen={isAsking}
        name={values.name.trim()}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </Stack>
  )
}

export default AddUserForm
