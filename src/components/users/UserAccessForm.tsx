'use client'

import { KeyOutlined } from '@mui/icons-material'
import { Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import SwitchSetting from '@/components/settings/SwitchSetting'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormActions from '@/components/ui/FormActions'
import MakeAdminDialog from '@/components/users/MakeAdminDialog'
import RemoveUser from '@/components/users/RemoveUser'
import RoleField from '@/components/users/RoleField'
import { useUserAccess } from '@/hooks/users/useUserAccess'
import type { UserAccessFormProps } from '@/types/components'

const UserAccessForm = ({ user, children }: UserAccessFormProps) => {
  const t = useTranslations('users')
  const {
    values,
    isPending,
    hasChanges,
    change,
    save,
    question,
    cancel,
    confirm,
  } = useUserAccess(user)

  return (
    <Stack spacing={2}>
      <SettingGroup icon={<KeyOutlined />} title={t('access')}>
        <RoleField value={values.role} onChange={role => change({ role })} />
        <SwitchSetting
          label={t('canSignIn')}
          help={t('canSignInHelp')}
          isOn={!values.isDisabled}
          onChange={isOn => change({ isDisabled: !isOn })}
        />
      </SettingGroup>
      {children}
      <FormActions start={<RemoveUser user={user} />}>
        <Button
          variant='contained'
          onClick={save}
          loading={isPending}
          disabled={!hasChanges}
        >
          {t('save')}
        </Button>
      </FormActions>
      <MakeAdminDialog
        isOpen={question === 'admin'}
        name={user.name}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
      <ConfirmDialog
        isOpen={question === 'disable'}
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
