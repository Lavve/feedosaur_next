import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import AuthCard from '@/components/auth/AuthCard'
import LoginForm from '@/components/auth/LoginForm'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getCurrentUser } from '@/lib/auth/session'
import { hasUsers } from '@/lib/db/users'

export const generateMetadata = createPageTitle('auth.signInTitle')

const LoginPage = async () => {
  if (await getCurrentUser()) {
    redirect(ROUTES.home)
  }
  if (!hasUsers()) {
    redirect(ROUTES.setup)
  }
  const t = await getTranslations('app')

  return (
    <AuthCard title={APP_NAME} description={t('tagline')}>
      <LoginForm />
    </AuthCard>
  )
}

export default LoginPage
