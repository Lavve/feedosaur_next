'use client'

import { Logout } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SignOutDialog from '@/components/auth/SignOutDialog'
import { useSignOut } from '@/hooks/auth/useSignOut'

const SignOutButton = () => {
  const t = useTranslations('auth')
  const { ask, dialog } = useSignOut()

  return (
    <>
      <Button onClick={ask} startIcon={<Logout />}>
        {t('signOut')}
      </Button>
      <SignOutDialog {...dialog} />
    </>
  )
}

export default SignOutButton
