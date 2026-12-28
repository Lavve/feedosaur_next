import { getLocale, getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import TemplateForm from '@/components/notifications/TemplateForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getTargets } from '@/lib/db/notificationTargets'
import { getTemplateTexts } from '@/lib/notifications/getTemplateTexts'
import { getEvents } from '@/utils/notificationEvents'

export const generateMetadata = createPageTitle('notifications.newTemplate')

const NewTemplatePage = async () => {
  const user = await requireUser()
  const t = await getTranslations('notifications')
  const texts = getTemplateTexts(await getLocale())

  return (
    <PageContent>
      <PageHeader title={t('newTemplate')} backHref={ROUTES.notifications} />
      <TemplateForm
        {...texts}
        id={null}
        filterCount={0}
        draft={{
          event: 'filter',
          name: '',
          targetIds: null,
          ...texts.startTexts.filter,
        }}
        events={getEvents(user.role)}
        targets={getTargets(user.id).map(({ id, name }) => ({ id, name }))}
      />
    </PageContent>
  )
}

export default NewTemplatePage
