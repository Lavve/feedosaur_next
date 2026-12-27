'use client'

import { Button, FormControlLabel, Stack, Switch } from '@mui/material'
import { useTranslations } from 'next-intl'
import RoleField from '@/components/users/RoleField'
import { useUserAccess } from '@/hooks/users/useUserAccess'
import type { ManagedUserProps } from '@/types/components'

const UserAccessForm = ({ user }: ManagedUserProps) => {
  const t = useTranslations('users')
  const { values, isPending, hasChanges, change, save } = useUserAccess(user)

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
    </Stack>
  )
}

export default UserAccessForm
