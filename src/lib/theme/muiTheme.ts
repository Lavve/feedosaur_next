import { createTheme, type Theme } from '@mui/material/styles'
import Link from 'next/link'
import {
  DARK_COLORS,
  FONTS,
  LIGHT_COLORS,
  PRIMARY_COLORS,
} from '@/constants/theme'
import type { Font, PrimaryColor } from '@/types/theme'

type PrimaryTones = (typeof PRIMARY_COLORS)[PrimaryColor]['dark' | 'light']

const createPalette = (
  colors: typeof DARK_COLORS | typeof LIGHT_COLORS,
  primary: PrimaryTones
) => ({
  primary: { ...primary, contrastText: colors.ON_COLOR },
  secondary: { main: colors.TEXT_SECONDARY, contrastText: colors.ON_COLOR },
  error: { main: colors.ERROR, contrastText: colors.ON_COLOR },
  warning: { main: colors.WARNING, contrastText: colors.ON_COLOR },
  info: { main: colors.NEWS, contrastText: colors.ON_COLOR },
  success: { main: colors.SUCCESS, contrastText: colors.ON_COLOR },
  background: { default: colors.BACKGROUND, paper: colors.SURFACE },
  text: { primary: colors.TEXT, secondary: colors.TEXT_SECONDARY },
  divider: colors.DIVIDER,
  action: {
    active: colors.ICON,
    disabled: colors.DISABLED,
    disabledBackground: colors.DISABLED_BACKGROUND,
  },
})

export const createAppTheme = (primaryColor: PrimaryColor, font: Font) => {
  const primary = PRIMARY_COLORS[primaryColor]
  return createTheme({
    cssVariables: { colorSchemeSelector: 'data' },
    colorSchemes: {
      dark: { palette: createPalette(DARK_COLORS, primary.dark) },
      light: { palette: createPalette(LIGHT_COLORS, primary.light) },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: FONTS[font].family,
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiButtonBase: {
        defaultProps: { LinkComponent: Link },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, minHeight: 44 },
        },
        variants: [
          {
            props: { variant: 'contained', color: 'primary' },
            style: ({ theme }) => ({
              backgroundColor: theme.vars?.palette.primary.container,
              color: theme.vars?.palette.primary.onContainer,
              '&:hover': {
                backgroundColor: `color-mix(in srgb, ${theme.vars?.palette.primary.container}, ${theme.vars?.palette.primary.onContainer} 12%)`,
              },
            }),
          },
        ],
      },
      MuiToggleButton: {
        styleOverrides: {
          root: { textTransform: 'none', minHeight: 44, paddingInline: 16 },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, minWidth: 0 },
        },
      },
      MuiChip: {
        variants: [
          {
            props: { variant: 'filled', color: 'primary' },
            style: ({ theme }) => ({
              backgroundColor: theme.vars?.palette.primary.container,
              color: theme.vars?.palette.primary.onContainer,
            }),
          },
          ...(['error', 'warning', 'info', 'success'] as const).map(color => ({
            props: { variant: 'filled' as const, color },
            style: ({ theme }: { theme: Theme }) => ({
              backgroundColor: `color-mix(in srgb, ${theme.vars?.palette[color].main} 18%, transparent)`,
              color: theme.vars?.palette[color].main,
            }),
          })),
        ],
      },
    },
  })
}
