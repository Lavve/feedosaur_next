import type {
  MESSAGE_HORIZONTAL,
  MESSAGE_VERTICAL,
} from '@/constants/messagePlace'
import type {
  CORNERS,
  FONTS,
  PRIMARY_COLORS,
  TEXT_SIZE_VARIABLE,
  THEME_MODES,
} from '@/constants/theme'

export type PrimaryColor = keyof typeof PRIMARY_COLORS

export type ThemeMode = (typeof THEME_MODES)[number]

export type Font = keyof typeof FONTS

export type Corners = (typeof CORNERS)[number]

export type Appearance = {
  themeMode: ThemeMode | 'system'
  primaryColor: PrimaryColor
  font: Font
  corners: Corners
}

export type TextSize = {
  app: number
  article: number
}

/** Of the short messages in the app. */
export type MessagePlace = {
  vertical: (typeof MESSAGE_VERTICAL)[number]
  horizontal: (typeof MESSAGE_HORIZONTAL)[number]
}

export type TextSizeStyle = {
  fontSize: string
  [TEXT_SIZE_VARIABLE]: string
}
