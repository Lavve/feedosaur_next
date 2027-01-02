'use client'

import { useMarkOpenedEvents } from '@/hooks/events/useMarkOpenedEvents'

const EventLink = () => {
  useMarkOpenedEvents()

  return null
}

export default EventLink
