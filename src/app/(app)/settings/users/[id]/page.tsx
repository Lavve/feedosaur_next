import { Box, Divider, Typography } from '@mui/material'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PasswordLinkSection from '@/components/users/PasswordLinkSection'
import RemoveUser from '@/components/users/RemoveUser'
import UserAccessForm from '@/components/users/UserAccessForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getManagedUser } from '@/lib/db/users'
import type { IdPageProps } from '@/types/components'

export const generateMetadata = createPageTitle('users.editTitle')

const EditUserPage = async ({ params }: IdPageProps) => {
  const admin = await requireAdmin()
  const t = await getTranslations('users')
  const user = getManagedUser(Number((await params).id))
  if (!user) {
    redirect(ROUTES.users)
  }
  if (user.id === admin.id) {
    redirect(ROUTES.profile)
  }

  return (
    <PageContent>
      <PageHeader title={t('editTitle')} backHref={ROUTES.users} />
      <Box>
        <Typography>{user.name}</Typography>
        <Typography variant='body2' color='secondary'>
          {user.email}
        </Typography>
      </Box>
      <UserAccessForm user={user} />
      {!user.isDisabled && (
        <>
          <Divider />
          <PasswordLinkSection user={user} />
        </>
      )}
      <RemoveUser user={user} />
    </PageContent>
  )
}

export default EditUserPage
