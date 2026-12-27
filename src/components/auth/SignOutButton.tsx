import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { signOut } from '@/app/login/actions'

const SignOutButton = () => {
  const t = useTranslations('auth')

  return (
    <form action={signOut}>
      <Button type='submit'>{t('signOut')}</Button>
    </form>
  )
}

export default SignOutButton
