'use client'

import { Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordLink from '@/components/users/PasswordLink'
import { usePasswordLink } from '@/hooks/users/usePasswordLink'
import type { ManagedUserProps } from '@/types/components'

const PasswordLinkSection = ({ user }: ManagedUserProps) => {
  const t = useTranslations('users')
  const { token, isPending, createLink } = usePasswordLink(user.id)

  return (
    <Box component='section'>
      <Typography component='h2' variant='h6' sx={{ mb: 0.5 }}>
        {t('password')}
      </Typography>
      {token ? (
        <PasswordLink token={token} name={user.name} />
      ) : (
        <>
          <Typography color='secondary' variant='body2' sx={{ mb: 2 }}>
            {t(user.hasPassword ? 'forgottenHelp' : 'invitedHelp')}
          </Typography>
          <Button variant='outlined' onClick={createLink} loading={isPending}>
            {t('createLink')}
          </Button>
        </>
      )}
    </Box>
  )
}

export default PasswordLinkSection
