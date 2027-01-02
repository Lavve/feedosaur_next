import { getTranslations } from 'next-intl/server'
import EventList from '@/components/events/EventList'
import EventSettings from '@/components/events/EventSettings'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getUserEvents } from '@/lib/db/events'
import { isFeatureOn } from '@/lib/db/features'
import { getTargets } from '@/lib/db/notificationTargets'
import { getUserSettings } from '@/lib/db/userSettings'

export const generateMetadata = createPageTitle('events.title')

const EventsPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('events')

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <EventList
        events={getUserEvents(user.id)}
        isAdmin={user.role === 'admin'}
      />
      <EventSettings
        eventDays={getUserSettings(user.id).eventDays}
        canAddTarget={
          isFeatureOn('notifications') && getTargets(user.id).length === 0
        }
      />
    </PageContent>
  )
}

export default EventsPage
