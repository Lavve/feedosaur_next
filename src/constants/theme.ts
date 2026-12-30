/** The names are saved in the database, so a key must never change. */
export const PRIMARY_COLORS = {
  meteorite: {
    dark: { main: '#C3B47E', container: '#423C28', onContainer: '#E4DBB9' },
    light: { main: '#6B5B2E', container: '#E9E1C4', onContainer: '#473C1C' },
  },
  moss: {
    dark: { main: '#A5AE7F', container: '#3B4229', onContainer: '#D5DBBC' },
    light: { main: '#58613A', container: '#DDE2C8', onContainer: '#3A4222' },
  },
  sage: {
    dark: { main: '#98AD8E', container: '#334130', onContainer: '#CBDAC4' },
    light: { main: '#4A6343', container: '#D6E2D0', onContainer: '#2F4529' },
  },
  lichen: {
    dark: { main: '#A9A88C', container: '#3E3E30', onContainer: '#DAD9C6' },
    light: { main: '#605E43', container: '#E2E1D0', onContainer: '#424029' },
  },
  bark: {
    dark: { main: '#B5A08A', container: '#43392D', onContainer: '#E2D5C6' },
    light: { main: '#735B42', container: '#EADFD2', onContainer: '#4E3B28' },
  },
  slate: {
    dark: { main: '#93AABD', container: '#2E3D4A', onContainer: '#C8D8E5' },
    light: { main: '#44607A', container: '#D3DFE9', onContainer: '#2A4258' },
  },
  plum: {
    dark: { main: '#B29FBA', container: '#40364A', onContainer: '#DFD2E5' },
    light: { main: '#6B5478', container: '#E6DBEB', onContainer: '#483556' },
  },
} as const

/** Marks the chosen item in every menu. */
export const SELECTED_BACKGROUND =
  'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)'

export const THEME_MODES = ['light', 'dark'] as const

/** The names are saved in the database, so a key must never change. */
export const FONTS = {
  plex: {
    name: 'IBM Plex Sans',
    family: '"IBM Plex Sans Variable", Arial, sans-serif',
  },
  inter: { name: 'Inter', family: '"Inter Variable", Arial, sans-serif' },
  nunito: {
    name: 'Nunito Sans',
    family: '"Nunito Sans Variable", Arial, sans-serif',
  },
  atkinson: {
    name: 'Atkinson Hyperlegible',
    family: '"Atkinson Hyperlegible Next Variable", Arial, sans-serif',
  },
  literata: {
    name: 'Literata',
    family: '"Literata Variable", Georgia, serif',
  },
} as const

/** From straight to rounded. Buttons go the other way, see getCornerRadius(). */
export const CORNERS = [0, 1, 2, 3, 4] as const

/** For what is too small for the corners of a box. */
export const SMALL_RADIUS = 'calc(var(--mui-shape-borderRadius) * 0.4)'

export const TEXT_SIZE_VARIABLE = '--article-text-size'

export const DARK_COLORS = {
  BACKGROUND: '#181818',
  SURFACE: '#212121',
  DIVIDER: '#343434',
  TEXT: '#DEDEDB',
  TEXT_SECONDARY: '#A6A6A1',
  ICON: '#BEBEB9',
  DISABLED: '#84847F',
  DISABLED_BACKGROUND: '#2A2A2A',
  ON_COLOR: '#181818',
  ERROR: '#E3A095',
  ERROR_CONTAINER: '#B4483C',
  WARNING: '#D3B57C',
  NEWS: '#F2934A',
  NEWS_TEXT: '#F2934A',
  SUCCESS: '#98AD8E',
} as const

export const LIGHT_COLORS = {
  BACKGROUND: '#F5F5F4',
  SURFACE: '#FFFFFF',
  DIVIDER: '#D6D6D3',
  TEXT: '#292927',
  TEXT_SECONDARY: '#5F5F5A',
  ICON: '#565652',
  DISABLED: '#7F7F7A',
  DISABLED_BACKGROUND: '#E6E6E3',
  ON_COLOR: '#FFFFFF',
  ERROR: '#B3261E',
  ERROR_CONTAINER: '#B3261E',
  WARNING: '#7A5610',
  NEWS: '#D2600F',
  NEWS_TEXT: '#964008',
  SUCCESS: '#4A6343',
} as const
