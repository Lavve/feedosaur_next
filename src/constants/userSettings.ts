import type { Appearance } from '@/types/theme'
import type { ReadingSettings, UserSettings } from '@/types/userSettings'

export const DEFAULT_APPEARANCE: Appearance = {
  themeMode: 'system',
  primaryColor: 'moss',
  font: 'plex',
  corners: 2,
}

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  newFeedUnreadDays: 3,
  swipeLeft: 'save',
  swipeRight: 'read',
  cornerButton: 'open',
  hasReadButton: true,
  hasSaveButton: true,
  hasFilterButton: true,
  hasOpenButton: true,
  hasSummaryButton: true,
  asksBeforeSummary: true,
  stepButtons: 'off',
  stepButtonsPosition: 'right',
  hasSmoothScroll: false,
  marksReadOnScroll: false,
  hasPullToRefresh: true,
  timeStyle: 'relative',
  showsUnreadOutside: true,
  keepsUnreadUntilHeard: false,
  playsNextEpisode: false,
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  ...DEFAULT_APPEARANCE,
  ...DEFAULT_READING_SETTINGS,
  articleOrder: 'newest',
  listDensity: 'cozy',
  language: null,
  dateFormat: 'text',
  clockFormat: '24',
  playbackSpeed: 1,
  hasVibration: false,
  eventDays: 30,
}

export const NEW_FEED_UNREAD_DAYS = [0, 1, 3, 7, 14, 30]

/** As `31 Dec 2026`, `2026-12-31`, `31/12/2026`, `12/31/2026` and `31.12.2026`. */
export const DATE_FORMATS = [
  'text',
  'iso',
  'dayFirst',
  'monthFirst',
  'dots',
] as const

export const CLOCK_FORMATS = ['24', '12'] as const

export const TIME_STYLES = ['relative', 'absolute'] as const

export const LIST_DENSITIES = [
  'compact',
  'cozy',
  'detailed',
  'expanded',
] as const

export const STEP_BUTTONS = ['off', 'touch', 'always'] as const

export const STEP_BUTTONS_POSITIONS = ['left', 'center', 'right'] as const
