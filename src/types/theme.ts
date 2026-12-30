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

export type TextSizeStyle = {
  fontSize: string
  [TEXT_SIZE_VARIABLE]: string
}
