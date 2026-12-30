import { List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import AddButton from '@/components/ui/AddButton'
import UserRow from '@/components/users/UserRow'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getManagedUsers } from '@/lib/db/users'

export const generateMetadata = createPageTitle('users.title')

const UsersPage = async () => {
  const admin = await requireAdmin()
  const t = await getTranslations('users')

  return (
    <PageContent>
      <PageHeader title={t('title')}>
        <AddButton href={ROUTES.newUser} label={t('newTitle')} />
      </PageHeader>
      <Typography variant='body2' color='secondary'>
        {t('help')}
      </Typography>
      <List disablePadding>
        {getManagedUsers().map(user => (
          <UserRow key={user.id} user={user} isSelf={user.id === admin.id} />
        ))}
      </List>
    </PageContent>
  )
}

export default UsersPage
