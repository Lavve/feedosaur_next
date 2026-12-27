import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import AddUserForm from '@/components/users/AddUserForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('users.newTitle')

const NewUserPage = async () => {
  await requireAdmin()
  const t = await getTranslations('users')

  return (
    <PageContent>
      <PageHeader title={t('newTitle')} backHref={ROUTES.users} />
      <AddUserForm />
    </PageContent>
  )
}

export default NewUserPage
