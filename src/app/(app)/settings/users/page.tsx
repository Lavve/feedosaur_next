import { PeopleOutlined } from '@mui/icons-material'
import { Button, List } from '@mui/material'
import { getLocale, getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PageSection from '@/components/ui/PageSection'
import UserRow from '@/components/users/UserRow'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getManagedUsers } from '@/lib/db/users'
import { sortByName } from '@/utils/sortByName'

export const generateMetadata = createPageTitle('users.title')

const UsersPage = async () => {
  const admin = await requireAdmin()
  const t = await getTranslations('users')
  const users = sortByName(getManagedUsers(), await getLocale())

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <PageSection
        icon={<PeopleOutlined />}
        title={t('accounts')}
        text={t('help')}
        action={
          <Button href={ROUTES.newUser} variant='outlined'>
            {t('newTitle')}
          </Button>
        }
      >
        <List disablePadding>
          {users.map(user => (
            <UserRow key={user.id} user={user} isSelf={user.id === admin.id} />
          ))}
        </List>
      </PageSection>
    </PageContent>
  )
}

export default UsersPage
