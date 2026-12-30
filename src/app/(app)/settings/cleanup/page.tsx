import { Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import CleanupSettings from '@/components/settings/CleanupSettings'
import RelativeTime from '@/components/ui/RelativeTime'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getCleanupSettings, getCleanupTime } from '@/lib/db/cleanup'
import { countUsers } from '@/lib/db/users'

export const generateMetadata = createPageTitle('settings.cleanup')

const CleanupSettingsPage = async () => {
  await requireAdmin()
  const t = await getTranslations('settings')
  const time = getCleanupTime()

  return (
    <PageContent>
      <PageHeader title={t('cleanup')} />
      <Typography variant='body2' color='secondary'>
        {time
          ? t.rich('cleanupTime', {
              time: () => <RelativeTime time={time} isLong />,
            })
          : t('cleanupNotYet')}
      </Typography>
      <CleanupSettings
        settings={getCleanupSettings()}
        hasSeveralUsers={countUsers() > 1}
      />
    </PageContent>
  )
}

export default CleanupSettingsPage
