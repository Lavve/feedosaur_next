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
import { LOCALES } from '@/i18n/locales'
import {
  describeBody,
  describeErrors,
  describeJson,
  describeObject,
  ref,
} from '@/lib/api/openApiParts'
import type { PUBLIC_SETTINGS } from '@/lib/api/publicSettings'

const BOOLEAN = { type: 'boolean' }

const describeChoice = (choices: readonly string[], description?: string) => ({
  type: 'string',
  enum: choices,
  ...(description && { description }),
})

const SETTINGS: Record<(typeof PUBLIC_SETTINGS)[number], object> = {
  language: {
    type: ['string', 'null'],
    enum: [...LOCALES, null],
    description: 'Null is the language of the browser',
  },
  dateFormat: describeChoice(
    DATE_FORMATS,
    'As `31 Dec 2026`, `2026-12-31`, `31/12/2026`, `12/31/2026` and `31.12.2026`'
  ),
  clockFormat: describeChoice(CLOCK_FORMATS, 'Hours of a day, 24 or 12'),
  themeMode: describeChoice(
    ['system', ...THEME_MODES],
    '`system` follows the device'
  ),
  primaryColor: describeChoice(Object.keys(PRIMARY_COLORS)),
  font: describeChoice(Object.keys(FONTS)),
  corners: {
    type: 'integer',
    enum: CORNERS,
    description:
      '0 is straight boxes and round buttons, 4 is rounded boxes and straight buttons',
  },
  articleOrder: describeChoice(['newest', 'oldest'], 'Only in the app'),
  listDensity: describeChoice(LIST_DENSITIES),
  timeStyle: describeChoice(TIME_STYLES),
  newFeedUnreadDays: {
    type: 'integer',
    enum: NEW_FEED_UNREAD_DAYS,
    description: 'How many days back count as unread when a feed is added',
  },
  swipeLeft: describeChoice(SWIPE_ACTIONS),
  swipeRight: describeChoice(SWIPE_ACTIONS),
  cornerButton: describeChoice(
    CORNER_ACTIONS,
    'In the corner of an article. It is not shown below the article as well'
  ),
  hasReadButton: BOOLEAN,
  hasSaveButton: BOOLEAN,
  hasFilterButton: BOOLEAN,
  hasOpenButton: BOOLEAN,
  hasSummaryButton: {
    ...BOOLEAN,
    description: 'Only shown to those who have connected an AI service',
  },
  stepButtons: describeChoice(STEP_BUTTONS),
  stepButtonsPosition: describeChoice(STEP_BUTTONS_POSITIONS),
  hasSmoothScroll: BOOLEAN,
  hasPullToRefresh: BOOLEAN,
  hasVibration: BOOLEAN,
  marksReadOnScroll: BOOLEAN,
  showsUnreadOutside: BOOLEAN,
  playbackSpeed: { type: 'number', enum: PLAYBACK_SPEEDS },
  keepsUnreadUntilHeard: BOOLEAN,
  playsNextEpisode: BOOLEAN,
}

export const SETTINGS_PATHS = {
  '/settings': {
    get: {
      operationId: 'getSettings',
      tags: ['Settings'],
      summary: 'The settings of the user',
      responses: {
        200: describeJson('The settings', ref('Settings')),
        ...describeErrors(),
      },
    },
    patch: {
      operationId: 'changeSettings',
      tags: ['Settings'],
      summary: 'Change settings. What is left out stays as it is',
      description:
        'A page that is already open shows them when it is reloaded.',
      requestBody: describeBody(
        {
          type: 'object',
          additionalProperties: false,
          properties: SETTINGS,
        },
        { themeMode: 'dark', playbackSpeed: 1.5 }
      ),
      responses: {
        200: describeJson('The settings as they are now', ref('Settings')),
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
}

export const SETTINGS_SCHEMAS = {
  Settings: describeObject(SETTINGS),
}
