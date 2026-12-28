import { EVENT_GROUPS, NOTIFICATION_EVENTS } from '@/constants/notifications'
import type { UserRole } from '@/types/auth'
import type { NotificationEvent } from '@/types/notifications'

const ADMIN_EVENTS: readonly NotificationEvent[] = EVENT_GROUPS.server

export const getEvents = (role: UserRole) =>
  NOTIFICATION_EVENTS.filter(
    event => role === 'admin' || !ADMIN_EVENTS.includes(event)
  )
