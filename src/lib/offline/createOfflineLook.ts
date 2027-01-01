import { DARK_COLORS, LIGHT_COLORS, PRIMARY_COLORS } from '@/constants/theme'
import type { OfflineLook } from '@/types/offline'
import type { Appearance, ThemeMode } from '@/types/theme'

export const createOfflineLook = ({
  themeMode,
  primaryColor,
}: Appearance): OfflineLook => {
  const getColors = (mode: ThemeMode) => {
    const colors = mode === 'dark' ? DARK_COLORS : LIGHT_COLORS
    const { main, container, onContainer } = PRIMARY_COLORS[primaryColor][mode]
    return {
      background: colors.BACKGROUND,
      surface: colors.SURFACE,
      divider: colors.DIVIDER,
      text: colors.TEXT,
      secondary: colors.TEXT_SECONDARY,
      primary: main,
      container,
      'on-container': onContainer,
    }
  }

  return {
    themeMode,
    colors: { light: getColors('light'), dark: getColors('dark') },
  }
}
