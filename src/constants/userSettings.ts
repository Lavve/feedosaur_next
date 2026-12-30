import type { UserSettings } from '@/types/userSettings'

export const DEFAULT_USER_SETTINGS: UserSettings = {
  newFeedUnreadDays: 3,
  articleOrder: 'newest',
  listDensity: 'cozy',
  language: null,
  themeMode: 'system',
  primaryColor: 'moss',
  font: 'plex',
  swipeLeft: 'save',
  swipeRight: 'read',
  stepButtons: 'off',
  stepButtonsPosition: 'right',
  hasSmoothScroll: false,
  marksReadOnScroll: false,
  hasPullToRefresh: true,
  timeStyle: 'relative',
  showsUnreadOutside: true,
  playbackSpeed: 1,
  keepsUnreadUntilHeard: false,
  playsNextEpisode: false,
}

export const NEW_FEED_UNREAD_DAYS = [0, 1, 3, 7, 14, 30]

export const TIME_STYLES = ['relative', 'absolute'] as const

export const LIST_DENSITIES = [
  'compact',
  'cozy',
  'detailed',
  'expanded',
] as const

export const STEP_BUTTONS = ['off', 'touch', 'always'] as const

export const STEP_BUTTONS_POSITIONS = ['left', 'center', 'right'] as const
