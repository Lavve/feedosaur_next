import { getUserSettings } from '@/lib/db/userSettings'
import type { UserSettings } from '@/types/userSettings'

/** Chosen by hand: a setting is not a part of the API until it is here. */
export const PUBLIC_SETTINGS = [
  'language',
  'dateFormat',
  'clockFormat',
  'themeMode',
  'primaryColor',
  'font',
  'corners',
  'articleOrder',
  'listDensity',
  'timeStyle',
  'newFeedUnreadDays',
  'swipeLeft',
  'swipeRight',
  'cornerButton',
  'hasReadButton',
  'hasSaveButton',
  'hasFilterButton',
  'hasOpenButton',
  'hasSummaryButton',
  'stepButtons',
  'stepButtonsPosition',
  'hasSmoothScroll',
  'hasPullToRefresh',
  'hasVibration',
  'marksReadOnScroll',
  'showsUnreadOutside',
  'playbackSpeed',
  'keepsUnreadUntilHeard',
  'playsNextEpisode',
] as const satisfies (keyof UserSettings)[]

export const getPublicSettings = (userId: number) => {
  const settings = getUserSettings(userId)
  return Object.fromEntries(PUBLIC_SETTINGS.map(name => [name, settings[name]]))
}
