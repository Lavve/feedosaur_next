import { Add } from '@mui/icons-material'
import { Button, List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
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
      <PageHeader title={t('title')} phoneBackHref={ROUTES.settings}>
        <Button href={ROUTES.newUser} variant='contained' startIcon={<Add />}>
          {t('add')}
        </Button>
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
