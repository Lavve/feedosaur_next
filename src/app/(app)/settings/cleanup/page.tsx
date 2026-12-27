import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import CleanupSettings from '@/components/settings/CleanupSettings'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getCleanupSettings } from '@/lib/db/cleanup'

export const generateMetadata = createPageTitle('settings.cleanup')

const CleanupSettingsPage = async () => {
  await requireAdmin()
  const t = await getTranslations('settings')

  return (
    <PageContent>
      <PageHeader title={t('cleanup')} phoneBackHref={ROUTES.settings} />
      <CleanupSettings settings={getCleanupSettings()} />
    </PageContent>
  )
}

export default CleanupSettingsPage
