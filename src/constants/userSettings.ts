import type { UserSettings } from '@/types/userSettings'

export const DEFAULT_USER_SETTINGS: UserSettings = {
  newFeedUnreadDays: 3,
  articleOrder: 'newest',
  language: null,
  themeMode: 'system',
  primaryColor: 'moss',
  font: 'plex',
  swipeLeft: 'save',
  swipeRight: 'read',
  hasStepButtons: false,
}

export const NEW_FEED_UNREAD_DAYS = [0, 1, 3, 7, 14, 30]
