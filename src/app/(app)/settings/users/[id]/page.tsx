import { Typography } from '@mui/material'
import { redirect } from 'next/navigation'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PasswordLinkSection from '@/components/users/PasswordLinkSection'
import TwoStepSection from '@/components/users/TwoStepSection'
import UserAccessForm from '@/components/users/UserAccessForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { hasTwoStepLogin } from '@/lib/db/twoStepLogin'
import { getManagedUser } from '@/lib/db/users'
import type { IdPageProps } from '@/types/components'

export const generateMetadata = createPageTitle('users.editTitle')

const EditUserPage = async ({ params }: IdPageProps) => {
  const admin = await requireAdmin()
  const user = getManagedUser(Number((await params).id))
  if (!user) {
    redirect(ROUTES.users)
  }
  if (user.id === admin.id) {
    redirect(ROUTES.profile)
  }

  return (
    <PageContent>
      <PageHeader title={user.name} backHref={ROUTES.users} />
      <Typography variant='body2' color='secondary'>
        {user.email}
      </Typography>
      <UserAccessForm user={user}>
        {!user.isDisabled && <PasswordLinkSection user={user} />}
        {hasTwoStepLogin(user.id) && <TwoStepSection user={user} />}
      </UserAccessForm>
    </PageContent>
  )
}

export default EditUserPage
