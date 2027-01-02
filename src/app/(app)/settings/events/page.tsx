import { getTranslations } from 'next-intl/server'
import EventList from '@/components/events/EventList'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getUserEvents } from '@/lib/db/events'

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
    </PageContent>
  )
}

export default EventsPage
