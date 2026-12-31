'use client'

import { Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import NewApiKey from '@/components/apiKeys/NewApiKey'
import PasswordField from '@/components/auth/PasswordField'
import PageHeader from '@/components/layout/PageHeader'
import SettingGroup from '@/components/settings/SettingGroup'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { API_KEY_ACCESS, API_KEY_NAME_MAX_LENGTH } from '@/constants/api'
import { ROUTES } from '@/constants/routes'
import { useAddApiKey } from '@/hooks/apiKeys/useAddApiKey'
import type { ApiKeyAccess } from '@/types/apiKeys'
import type { AddApiKeyFormProps } from '@/types/components'

const AddApiKeyForm = ({ email }: AddApiKeyFormProps) => {
  const t = useTranslations('apiKeys')
  const formId = useId()
  const { values, errors, apiKey, isPending, canSave, change, handleSubmit } =
    useAddApiKey()

  return (
    <>
      <PageHeader
        title={t(apiKey ? 'createdTitle' : 'newTitle')}
        backHref={ROUTES.apiKeys}
      />
      {apiKey ? (
        <NewApiKey apiKey={apiKey} />
      ) : (
        <Stack spacing={2}>
          <SettingGroup>
            <LimitedTextField
              label={t('name')}
              autoComplete='off'
              value={values.name}
              maxLength={API_KEY_NAME_MAX_LENGTH}
              onChange={({ target }) => change({ name: target.value })}
              error={Boolean(errors?.name)}
              helperText={errors?.name ?? t('nameHelp')}
            />
            <TextField
              select
              label={t('access')}
              value={values.access}
              onChange={({ target }) =>
                change({ access: target.value as ApiKeyAccess })
              }
              helperText={t(`accessHelp.${values.access}`)}
            >
              {API_KEY_ACCESS.map(access => (
                <MenuItem key={access} value={access}>
                  {t(`accessChoices.${access}`)}
                </MenuItem>
              ))}
            </TextField>
            {/* A form of its own, or password managers write the email in the name */}
            <Stack
              component='form'
              id={formId}
              onSubmit={handleSubmit}
              noValidate
              sx={{ gap: 2.5 }}
            >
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
                label={t('password')}
                autoComplete='current-password'
                value={values.currentPassword}
                onChange={({ target }) =>
                  change({ currentPassword: target.value })
                }
                error={errors?.currentPassword}
                helperText={t('passwordHelp')}
              />
            </Stack>
          </SettingGroup>
          <FormActions error={errors?.form}>
            <Button
              type='submit'
              form={formId}
              variant='contained'
              loading={isPending}
              disabled={!canSave}
            >
              {t('newTitle')}
            </Button>
          </FormActions>
        </Stack>
      )}
    </>
  )
}

export default AddApiKeyForm
