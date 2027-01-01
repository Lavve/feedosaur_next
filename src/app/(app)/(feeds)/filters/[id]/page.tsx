import { redirect } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import FilterForm from '@/components/filters/FilterForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { isFeatureOn } from '@/lib/db/features'
import { getFilter, getFilterPlaces } from '@/lib/db/filters'
import { countActiveTargets } from '@/lib/db/notificationTargets'
import { getTemplateOptions } from '@/lib/db/notificationTemplates'
import type { IdPageProps, SearchParamsProps } from '@/types/components'
import { getFilterReturnPath } from '@/utils/filterReturnPath'

export const generateMetadata = createPageTitle('filters.editTitle')

const EditFilterPage = async ({
  params,
  searchParams,
}: IdPageProps & SearchParamsProps) => {
  const user = await requireUser()
  const t = await getTranslations('filters')
  const filter = getFilter(user.id, Number((await params).id))
  if (!filter) {
    redirect(ROUTES.filters)
  }
  const {
    id,
    subscriptionId,
    categoryId,
    match,
    conditions,
    action,
    notifies,
    name,
    templateIds,
    isEnabled,
  } = filter
  const returnTo = getFilterReturnPath(await searchParams)

  return (
    <PageContent hasColumns>
      <PageHeader title={t('editTitle')} backHref={returnTo} />
      <FilterForm
        id={id}
        draft={{
          subscriptionId,
          categoryId,
          match,
          conditions,
          action,
          notifies,
          name,
          templateIds,
        }}
        isEnabled={isEnabled}
        templates={getTemplateOptions(user.id, user.role, await getLocale())}
        hasTargets={countActiveTargets(user.id) > 0}
        canNotify={isFeatureOn('notifications')}
        places={getFilterPlaces(user.id)}
        returnTo={returnTo}
      />
    </PageContent>
  )
}

export default EditFilterPage
