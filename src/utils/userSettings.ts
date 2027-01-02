import { EVENT_DAYS } from '@/constants/events'
import { PLAYBACK_SPEEDS } from '@/constants/player'
import { CORNER_ACTIONS, SWIPE_ACTIONS } from '@/constants/swipe'
import { CORNERS, FONTS, PRIMARY_COLORS, THEME_MODES } from '@/constants/theme'
import {
  CLOCK_FORMATS,
  DATE_FORMATS,
  LIST_DENSITIES,
  NEW_FEED_UNREAD_DAYS,
  STEP_BUTTONS,
  STEP_BUTTONS_POSITIONS,
  TIME_STYLES,
} from '@/constants/userSettings'
import { isLocale } from '@/i18n/locales'
import type { UserSettings } from '@/types/userSettings'

type Check = (value: unknown) => boolean

const isKeyOf =
  (choices: object): Check =>
  value =>
    typeof value === 'string' && Object.hasOwn(choices, value)

const isBoolean: Check = value => typeof value === 'boolean'

const isSwipeAction: Check = value =>
  SWIPE_ACTIONS.some(action => action === value)

const CHECKS: Record<keyof UserSettings, Check> = {
  language: value => value === null || isLocale(value),
  dateFormat: value => DATE_FORMATS.some(format => format === value),
  clockFormat: value => CLOCK_FORMATS.some(format => format === value),
  articleOrder: value => value === 'newest' || value === 'oldest',
  listDensity: value => LIST_DENSITIES.some(density => density === value),
  newFeedUnreadDays: value => NEW_FEED_UNREAD_DAYS.some(days => days === value),
  themeMode: value =>
    value === 'system' || THEME_MODES.some(mode => mode === value),
  primaryColor: isKeyOf(PRIMARY_COLORS),
  font: isKeyOf(FONTS),
  corners: value => CORNERS.some(corners => corners === value),
  swipeLeft: isSwipeAction,
  swipeRight: isSwipeAction,
  cornerButton: value => CORNER_ACTIONS.some(action => action === value),
  hasReadButton: isBoolean,
  hasSaveButton: isBoolean,
  hasFilterButton: isBoolean,
  hasOpenButton: isBoolean,
  hasSummaryButton: isBoolean,
  asksBeforeSummary: isBoolean,
  stepButtons: value => STEP_BUTTONS.some(choice => choice === value),
  stepButtonsPosition: value =>
    STEP_BUTTONS_POSITIONS.some(position => position === value),
  hasSmoothScroll: isBoolean,
  marksReadOnScroll: isBoolean,
  hasPullToRefresh: isBoolean,
  hasVibration: isBoolean,
  timeStyle: value => TIME_STYLES.some(style => style === value),
  showsUnreadOutside: isBoolean,
  playbackSpeed: value => PLAYBACK_SPEEDS.some(speed => speed === value),
  keepsUnreadUntilHeard: isBoolean,
  playsNextEpisode: isBoolean,
  eventDays: value => EVENT_DAYS.some(days => days === value),
}

export const parseUserSettings = (
  body: Record<string, unknown>
): Partial<UserSettings> | null => {
  const entries = Object.entries(body)
  const isValid = entries.every(([key, value]) =>
    Object.hasOwn(CHECKS, key)
      ? CHECKS[key as keyof UserSettings](value)
      : false
  )
  return isValid && entries.length > 0 ? (body as Partial<UserSettings>) : null
}
