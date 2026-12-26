import { Box, Button, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import ShortcutList from '@/components/articles/ShortcutList'
import SignOutButton from '@/components/auth/SignOutButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import CleanupSettings from '@/components/settings/CleanupSettings'
import ReadingSettings from '@/components/settings/ReadingSettings'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCleanupSettings } from '@/lib/db/cleanup'
import { getUserSettings } from '@/lib/db/userSettings'

export const generateMetadata = createPageTitle('settings.title')

const SettingsPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('settings')
  const tFilters = await getTranslations('filters')
  const tShortcuts = await getTranslations('shortcuts')
  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap>{user.name}</Typography>
          <Typography variant='body2' color='secondary' noWrap>
            {user.email}
          </Typography>
        </Box>
        <SignOutButton />
      </Box>
      <ReadingSettings settings={getUserSettings(user.id)} />
      <section>
        <Typography component='h2' variant='h6'>
          {tFilters('title')}
        </Typography>
        <Typography variant='body2' color='secondary' sx={{ mt: 0.5, mb: 1 }}>
          {tFilters('settingsHelp')}
        </Typography>
        <Button component={NextLink} href={ROUTES.filters} variant='outlined'>
          {tFilters('showAll')}
        </Button>
      </section>
      {user.role === 'admin' && (
        <CleanupSettings settings={getCleanupSettings()} />
      )}
      <Typography component='h2' variant='h6'>
        {tShortcuts('title')}
      </Typography>
      <ShortcutList />
    </PageContent>
  )
}

export default SettingsPage
