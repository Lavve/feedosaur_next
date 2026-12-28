import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import RemoveTarget from '@/components/notifications/RemoveTarget'
import TargetForm from '@/components/notifications/TargetForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getTarget } from '@/lib/db/notificationTargets'
import type { IdPageProps } from '@/types/components'

export const generateMetadata = createPageTitle('notifications.editTitle')

const EditTargetPage = async ({ params }: IdPageProps) => {
  const user = await requireUser()
  const t = await getTranslations('notifications')
  const target = getTarget(user.id, Number((await params).id))
  if (!target) {
    redirect(ROUTES.notifications)
  }
  const { id, name, kind, url } = target

  return (
    <PageContent>
      <PageHeader title={t('editTitle')} backHref={ROUTES.notifications} />
      <TargetForm id={id} draft={{ name, kind, url }} />
      <RemoveTarget id={id} />
    </PageContent>
  )
}

export default EditTargetPage
