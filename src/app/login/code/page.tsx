import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import AuthCard from '@/components/auth/AuthCard'
import LoginCodeForm from '@/components/auth/LoginCodeForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getChallengedUser, getCurrentUser } from '@/lib/auth/session'
import type { SearchParamsProps } from '@/types/components'
import { getAddFeedPath } from '@/utils/addFeedPath'
import { getLoginPath } from '@/utils/loginPath'
import { getSharedAddress } from '@/utils/sharedAddress'

export const generateMetadata = createPageTitle('auth.codeTitle')

const LoginCodePage = async ({ searchParams }: SearchParamsProps) => {
  const sharedAddress = getSharedAddress(await searchParams)
  if (await getCurrentUser()) {
    redirect(sharedAddress ? getAddFeedPath(sharedAddress) : ROUTES.home)
  }
  if (!(await getChallengedUser())) {
    redirect(getLoginPath(ROUTES.login, sharedAddress))
  }
  const t = await getTranslations('auth')

  return (
    <AuthCard title={t('codeTitle')}>
      <LoginCodeForm sharedAddress={sharedAddress} />
    </AuthCard>
  )
}

export default LoginCodePage
