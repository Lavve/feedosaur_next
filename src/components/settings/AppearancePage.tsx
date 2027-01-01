import { Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import AppearanceSettings from '@/components/settings/AppearanceSettings'
import { requireUser } from '@/lib/auth/session'
import { getUserSettings } from '@/lib/db/userSettings'
import { getTextSize } from '@/lib/theme/getTextSize'

const AppearancePage = async () => {
  const user = await requireUser()
  const t = await getTranslations('settings')

  return (
    <PageContent hasColumns>
      <PageHeader title={t('appearance')} />
      <Typography variant='body2' color='secondary'>
        {t('followsAccount')}
      </Typography>
      <AppearanceSettings
        settings={getUserSettings(user.id)}
        textSize={await getTextSize()}
      />
    </PageContent>
  )
}

export default AppearancePage
