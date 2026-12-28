'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import BackLink from '@/components/ui/BackLink'
import LimitedTextField from '@/components/ui/LimitedTextField'
import PasswordLink from '@/components/users/PasswordLink'
import RoleField from '@/components/users/RoleField'
import { USER_NAME_MAX_LENGTH } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { useAddUser } from '@/hooks/users/useAddUser'

const AddUserForm = () => {
  const t = useTranslations('users')
  const tAuth = useTranslations('auth')
  const { values, errors, token, isPending, canSave, change, handleSubmit } =
    useAddUser()
  if (token) {
    return (
      <Stack spacing={2}>
        <PasswordLink token={token} name={values.name.trim()} />
        <Button
          component={BackLink}
          href={ROUTES.users}
          variant='contained'
          sx={{ alignSelf: { sm: 'flex-start' } }}
        >
          {t('done')}
        </Button>
      </Stack>
    )
  }

  return (
    <Stack component='form' onSubmit={handleSubmit} noValidate spacing={2.5}>
      {errors?.form && <Alert severity='error'>{errors.form}</Alert>}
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
      <Button
        type='submit'
        variant='contained'
        loading={isPending}
        disabled={!canSave}
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('newTitle')}
      </Button>
    </Stack>
  )
}

export default AddUserForm
