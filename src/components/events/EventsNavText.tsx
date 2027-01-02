'use client'

import { useTranslations } from 'next-intl'
import { useCounts } from '@/providers/CountsProvider'

const EventsNavText = () => {
  const t = useTranslations('events')

  return t('unread', { count: useCounts().counts.unreadEvents })
}

export default EventsNavText
