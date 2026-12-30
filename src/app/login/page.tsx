import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import AuthCard from '@/components/auth/AuthCard'
import LoginForm from '@/components/auth/LoginForm'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getCurrentUser } from '@/lib/auth/session'
import { hasUsers } from '@/lib/db/users'
import type { SearchParamsProps } from '@/types/components'
import { getAddFeedPath } from '@/utils/addFeedPath'
import { getSharedAddress } from '@/utils/sharedAddress'

export const generateMetadata = createPageTitle('auth.signInTitle')

const LoginPage = async ({ searchParams }: SearchParamsProps) => {
  const sharedAddress = getSharedAddress(await searchParams)
  if (await getCurrentUser()) {
    redirect(sharedAddress ? getAddFeedPath(sharedAddress) : ROUTES.home)
  }
  if (!hasUsers()) {
    redirect(ROUTES.setup)
  }
  const t = await getTranslations('app')

  return (
    <AuthCard title={APP_NAME} description={t('tagline')}>
      <LoginForm sharedAddress={sharedAddress} />
    </AuthCard>
  )
}

export default LoginPage
