'use client'

import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SignOutDialog from '@/components/auth/SignOutDialog'
import { useSignOut } from '@/hooks/auth/useSignOut'

const SignOutButton = () => {
  const t = useTranslations('auth')
  const { ask, dialog } = useSignOut()

  return (
    <>
      <Button variant='outlined' onClick={ask} sx={{ flexShrink: 0 }}>
        {t('signOut')}
      </Button>
      <SignOutDialog {...dialog} />
    </>
  )
}

export default SignOutButton
