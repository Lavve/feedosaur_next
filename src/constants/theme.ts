/** Every primary color has one tone per mode, so text stays readable in both. */
export const PRIMARY_COLORS = {
  blue: { dark: '#8CC8FF', light: '#0B62A8' },
  green: { dark: '#A9D6B8', light: '#1F6B40' },
  amber: { dark: '#F3C26B', light: '#855300' },
  coral: { dark: '#FFB3A8', light: '#A93B2B' },
  violet: { dark: '#CDBBFF', light: '#6243B5' },
  grey: { dark: '#C6D0DA', light: '#46545F' },
} as const

export type PrimaryColor = keyof typeof PRIMARY_COLORS

export const DEFAULT_PRIMARY_COLOR: PrimaryColor = 'blue'

export const DEFAULT_THEME_MODE = 'dark'

export const DARK_COLORS = {
  BACKGROUND: '#11161C',
  SURFACE: '#171E26',
  DIVIDER: '#2B3742',
  TEXT: '#E8EDF2',
  TEXT_SECONDARY: '#A9B7C4',
  ON_COLOR: '#11161C',
  ERROR: '#FF9C90',
  WARNING: '#F3C26B',
  SUCCESS: '#A9D6B8',
} as const

export const LIGHT_COLORS = {
  BACKGROUND: '#F6F8FA',
  SURFACE: '#FFFFFF',
  DIVIDER: '#C9D3DC',
  TEXT: '#17202A',
  TEXT_SECONDARY: '#506070',
  ON_COLOR: '#FFFFFF',
  ERROR: '#B3261E',
  WARNING: '#855300',
  SUCCESS: '#1F6B40',
} as const

export const APP_FONT_FAMILY = 'IBM Plex Sans Variable, Arial, sans-serif'
