'use client'

import { Button, FormControlLabel, Stack, Switch } from '@mui/material'
import { useTranslations } from 'next-intl'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import RoleField from '@/components/users/RoleField'
import { useUserAccess } from '@/hooks/users/useUserAccess'
import type { ManagedUserProps } from '@/types/components'

const UserAccessForm = ({ user }: ManagedUserProps) => {
  const t = useTranslations('users')
  const {
    values,
    isPending,
    hasChanges,
    change,
    save,
    isAsking,
    cancel,
    confirm,
  } = useUserAccess(user)

  return (
    <Stack spacing={2}>
      <RoleField value={values.role} onChange={role => change({ role })} />
      <FormControlLabel
        control={
          <Switch
            checked={!values.isDisabled}
            onChange={(_event, isChecked) => change({ isDisabled: !isChecked })}
          />
        }
        label={t('canSignIn')}
      />
      <Button
        variant='contained'
        onClick={save}
        loading={isPending}
        disabled={!hasChanges}
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('save')}
      </Button>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('disableTitle', { name: user.name })}
        text={t('disableText')}
        confirmLabel={t('disable')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </Stack>
  )
}

export default UserAccessForm
