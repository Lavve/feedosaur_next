import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { getTranslations } from 'next-intl/server'
import AuthCard from '@/components/auth/AuthCard'
import SetupForm from '@/components/auth/SetupForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { hasUsers } from '@/lib/db/users'

export const generateMetadata = createPageTitle('auth.setupPageTitle')

const SetupPage = async () => {
  // Without this the page would be built once, before there are any users
  await connection()
  if (hasUsers()) {
    redirect(ROUTES.login)
  }
  const t = await getTranslations('auth')

  return (
    <AuthCard title={t('setupTitle')} description={t('setupDescription')}>
      <SetupForm />
    </AuthCard>
  )
}

export default SetupPage
