import type {
  FONTS,
  PRIMARY_COLORS,
  TEXT_SIZE_VARIABLE,
  THEME_MODES,
} from '@/constants/theme'

export type PrimaryColor = keyof typeof PRIMARY_COLORS

export type ThemeMode = (typeof THEME_MODES)[number]

export type Font = keyof typeof FONTS

/** Follows the user to every device. */
export type Appearance = {
  /** The same as the device until the user has chosen. */
  themeMode: ThemeMode | 'system'
  primaryColor: PrimaryColor
  font: Font
}

/** In pixels. Belongs to the device. */
export type TextSize = {
  app: number
  article: number
}

export type TextSizeStyle = {
  fontSize: string
  [TEXT_SIZE_VARIABLE]: string
}
