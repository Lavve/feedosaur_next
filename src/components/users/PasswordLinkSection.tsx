'use client'

import { LockOutlined } from '@mui/icons-material'
import { Button, Typography } from '@mui/material'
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
    <SettingGroup icon={<LockOutlined />} title={t('password')}>
      {token ? (
        <PasswordLink token={token} name={user.name} />
      ) : (
        <>
          <Typography color='secondary' variant='body2'>
            {getHelp()}
          </Typography>
          <Button
            variant='outlined'
            onClick={createLink}
            loading={isPending}
            sx={{ alignSelf: 'flex-start' }}
          >
            {t('createLink')}
          </Button>
        </>
      )}
    </SettingGroup>
  )
}

export default PasswordLinkSection
