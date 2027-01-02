import { Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import ReadingSettings from '@/components/settings/ReadingSettings'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getAiState } from '@/lib/db/aiSettings'
import { isFeatureOn } from '@/lib/db/features'
import { getUserSettings } from '@/lib/db/userSettings'

export const generateMetadata = createPageTitle('settings.reading')

const ReadingSettingsPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('settings')

  return (
    <PageContent hasColumns>
      <PageHeader title={t('reading')} />
      <Typography variant='body2' color='secondary'>
        {t('followsAccount')}
      </Typography>
      <ReadingSettings
        settings={getUserSettings(user.id)}
        canSummarize={getAiState(user.id) === 'on'}
        hasPodcasts={isFeatureOn('podcasts')}
        canPullToRefresh={isFeatureOn('pullToRefresh')}
      />
    </PageContent>
  )
}

export default ReadingSettingsPage
