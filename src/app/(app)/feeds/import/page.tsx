import { getTranslations } from 'next-intl/server'
import ImportForm from '@/components/feeds/ImportForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('feeds.importTitle')

const ImportFeedsPage = async () => {
  await requireUser()
  const t = await getTranslations('feeds')
  return (
    <PageContent>
      <PageHeader title={t('importTitle')} backHref={ROUTES.feeds} />
      <ImportForm />
    </PageContent>
  )
}

export default ImportFeedsPage
