import { redirect } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import RemoveTemplate from '@/components/notifications/RemoveTemplate'
import TemplateForm from '@/components/notifications/TemplateForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategories, getCategoryFeeds } from '@/lib/db/categories'
import { getTargets } from '@/lib/db/notificationTargets'
import { getTemplate } from '@/lib/db/notificationTemplates'
import { getTemplateTexts } from '@/lib/notifications/getTemplateTexts'
import { getPresetName, getPresetText } from '@/lib/notifications/texts'
import type { IdPageProps } from '@/types/components'
import { getEvents } from '@/utils/notificationEvents'

export const generateMetadata = createPageTitle('notifications.editTemplate')

const EditTemplatePage = async ({ params }: IdPageProps) => {
  const user = await requireUser()
  const locale = await getLocale()
  const t = await getTranslations('notifications')
  const template = getTemplate(user.id, Number((await params).id))
  if (!template || !getEvents(user.role).includes(template.event)) {
    redirect(ROUTES.notifications)
  }
  const { id, event, preset, name, text, targetIds, filterCount } = template
  const texts = getTemplateTexts(locale)
  const presetName = getPresetName(preset, locale)
  const presetText = getPresetText(preset, locale)

  return (
    <PageContent>
      <PageHeader title={t('editTemplate')} backHref={ROUTES.notifications} />
      <TemplateForm
        {...texts}
        id={id}
        draft={{
          event,
          name: name ?? presetName,
          targetIds,
          frequency: template.frequency,
          skipsEmpty: template.skipsEmpty,
          source: template.source,
          subscriptionIds: template.subscriptionIds,
          categoryIds: template.categoryIds,
          ...(text ?? presetText),
        }}
        filterCount={filterCount}
        events={getEvents(user.role)}
        feeds={getCategoryFeeds(user.id)}
        categories={getCategories(user.id).map(category => ({
          id: category.id,
          name: category.name,
        }))}
        targets={getTargets(user.id).map(target => ({
          id: target.id,
          name: target.name,
        }))}
        startNames={{ ...texts.startNames, [event]: presetName }}
        startTexts={{ ...texts.startTexts, [event]: presetText }}
      />
      <RemoveTemplate id={id} filterCount={filterCount} />
    </PageContent>
  )
}

export default EditTemplatePage
