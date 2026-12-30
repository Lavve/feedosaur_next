import { Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import FeatureSettings from '@/components/settings/FeatureSettings'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getFeatures, getFeatureUse } from '@/lib/db/features'

export const generateMetadata = createPageTitle('features.title')

const FeaturesPage = async () => {
  await requireAdmin()
  const t = await getTranslations('features')

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <Typography variant='body2' color='secondary'>
        {t('help')}
      </Typography>
      <FeatureSettings settings={getFeatures()} use={getFeatureUse()} />
    </PageContent>
  )
}

export default FeaturesPage
