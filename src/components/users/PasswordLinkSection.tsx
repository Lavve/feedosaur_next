'use client'

import { LockOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import PasswordLink from '@/components/users/PasswordLink'
import { usePasswordLink } from '@/hooks/users/usePasswordLink'
import type { ManagedUserProps } from '@/types/components'

const PasswordLinkSection = ({ user }: ManagedUserProps) => {
  const t = useTranslations('users')
  const { token, isPending, createLink } = usePasswordLink(user.id)
  const getHelp = () => {
    if (user.hasPassword) {
      return t('forgottenHelp')
    }
    return t(user.needsNewLink ? 'expiredHelp' : 'invitedHelp')
  }

  return (
    <SettingGroup
      icon={<LockOutlined />}
      title={t('password')}
      text={!token && getHelp()}
      action={
        !token && (
          <Button variant='outlined' onClick={createLink} loading={isPending}>
            {t('createLink')}
          </Button>
        )
      }
    >
      {token && <PasswordLink token={token} name={user.name} />}
    </SettingGroup>
  )
}

export default PasswordLinkSection
