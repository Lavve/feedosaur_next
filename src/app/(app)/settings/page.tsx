import { Box, Divider, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import SignOutButton from '@/components/auth/SignOutButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import EditProfileButton from '@/components/profile/EditProfileButton'
import AppearanceSettings from '@/components/settings/AppearanceSettings'
import CleanupSettings from '@/components/settings/CleanupSettings'
import ReadingSettings from '@/components/settings/ReadingSettings'
import UsersSection from '@/components/settings/UsersSection'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCleanupSettings } from '@/lib/db/cleanup'
import { getUserSettings } from '@/lib/db/userSettings'
import { getTextSize } from '@/lib/theme/getTextSize'

export const generateMetadata = createPageTitle('settings.title')

const SettingsPage = async () => {
  const user = await requireUser()
  const settings = getUserSettings(user.id)
  const t = await getTranslations('settings')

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
        <EditProfileButton />
        <SignOutButton />
      </Box>
      <Divider sx={{ my: 2 }} />
      <AppearanceSettings settings={settings} textSize={await getTextSize()} />
      <Divider sx={{ my: 2 }} />
      <ReadingSettings settings={settings} />
      {user.role === 'admin' && (
        <>
          <Divider sx={{ my: 2 }} />
          <UsersSection />
          <Divider sx={{ my: 2 }} />
          <CleanupSettings settings={getCleanupSettings()} />
        </>
      )}
    </PageContent>
  )
}

export default SettingsPage
