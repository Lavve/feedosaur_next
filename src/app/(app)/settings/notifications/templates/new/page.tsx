import { getLocale, getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import TemplateForm from '@/components/notifications/TemplateForm'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getAiState } from '@/lib/db/aiSettings'
import { getCategories, getCategoryFeeds } from '@/lib/db/categories'
import { getTargets } from '@/lib/db/notificationTargets'
import { getTimeZone } from '@/lib/db/timeZone'
import { getUserSettings } from '@/lib/db/userSettings'
import { getTemplateTexts } from '@/lib/notifications/getTemplateTexts'
import { getEvents } from '@/utils/notificationEvents'
import { sortByName } from '@/utils/sortByName'
import { ALL_FEEDS, DEFAULT_FREQUENCY } from '@/utils/templateDraft'

export const generateMetadata = createPageTitle('notifications.newTemplate')

const NewTemplatePage = async () => {
  const user = await requireUser()
  const locale = await getLocale()
  const t = await getTranslations('notifications')
  const timeZone = getTimeZone(user.id)
  const texts = getTemplateTexts(locale, getUserSettings(user.id), timeZone)

  return (
    <PageContent hasColumns>
      <PageHeader title={t('newTemplate')} backHref={ROUTES.notifications} />
      <TemplateForm
        {...texts}
        aiState={getAiState(user.id)}
        timeZone={timeZone}
        id={null}
        isEnabled
        filterCount={0}
        draft={{
          event: 'filter',
          name: texts.startNames.filter,
          targetIds: null,
          frequency: DEFAULT_FREQUENCY,
          sendMinute: null,
          skipsEmpty: true,
          ...ALL_FEEDS,
          ...texts.startTexts.filter,
        }}
        events={getEvents(user.role)}
        feeds={getCategoryFeeds(user.id)}
        categories={getCategories(user.id).map(category => ({
          id: category.id,
          name: category.name,
        }))}
        targets={sortByName(getTargets(user.id), locale).map(
          ({ id, name }) => ({ id, name })
        )}
      />
    </PageContent>
  )
}

export default NewTemplatePage
