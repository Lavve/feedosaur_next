import { Button } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import AuthCard from '@/components/auth/AuthCard'
import ChoosePasswordForm from '@/components/auth/ChoosePasswordForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getPasswordLinkUser } from '@/lib/db/passwordLinks'
import type { InvitePageProps } from '@/types/components'

export const generateMetadata = createPageTitle('auth.inviteTitle')

const InvitePage = async ({ params }: InvitePageProps) => {
  const { token } = await params
  const user = getPasswordLinkUser(token)
  const t = await getTranslations('auth')
  if (!user) {
    return (
      <AuthCard title={t('linkUsedTitle')} description={t('linkUsedText')}>
        <Button href={ROUTES.login} variant='contained'>
          {t('signIn')}
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={t('welcome', { name: user.name })}
      description={t('choosePassword')}
    >
      <ChoosePasswordForm token={token} email={user.email} />
    </AuthCard>
  )
}

export default InvitePage
