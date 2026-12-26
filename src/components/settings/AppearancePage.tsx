import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import AppearanceSettings from '@/components/settings/AppearanceSettings'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getUserSettings } from '@/lib/db/userSettings'
import { getTextSize } from '@/lib/theme/getTextSize'

/** Also shown beside the list when a wide screen has nothing else to show. */
const AppearancePage = async () => {
  const user = await requireUser()
  const t = await getTranslations('settings')
  return (
    <PageContent>
      <PageHeader title={t('appearance')} phoneBackHref={ROUTES.settings} />
      <AppearanceSettings
        settings={getUserSettings(user.id)}
        textSize={await getTextSize()}
      />
    </PageContent>
  )
}

export default AppearancePage
