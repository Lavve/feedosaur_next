import { createTheme } from '@mui/material/styles'
import Link from 'next/link'
import {
  APP_FONT_FAMILY,
  DARK_COLORS,
  LIGHT_COLORS,
  PRIMARY_COLORS,
  type PrimaryColor,
} from '@/constants/theme'

type PrimaryTones = (typeof PRIMARY_COLORS)[PrimaryColor]['dark' | 'light']

const createPalette = (
  colors: typeof DARK_COLORS | typeof LIGHT_COLORS,
  primary: PrimaryTones
) => ({
  primary: { ...primary, contrastText: colors.ON_COLOR },
  secondary: { main: colors.TEXT_SECONDARY, contrastText: colors.ON_COLOR },
  error: { main: colors.ERROR, contrastText: colors.ON_COLOR },
  warning: { main: colors.WARNING, contrastText: colors.ON_COLOR },
  success: { main: colors.SUCCESS, contrastText: colors.ON_COLOR },
  background: { default: colors.BACKGROUND, paper: colors.SURFACE },
  text: { primary: colors.TEXT, secondary: colors.TEXT_SECONDARY },
  divider: colors.DIVIDER,
})

export const createAppTheme = (primaryColor: PrimaryColor) => {
  const primary = PRIMARY_COLORS[primaryColor]
  return createTheme({
    cssVariables: { colorSchemeSelector: 'data' },
    colorSchemes: {
      dark: { palette: createPalette(DARK_COLORS, primary.dark) },
      light: { palette: createPalette(LIGHT_COLORS, primary.light) },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: APP_FONT_FAMILY,
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiButtonBase: {
        // Everything that can be pressed and has an href becomes a link in the app
        defaultProps: { LinkComponent: Link },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, minHeight: 44 },
        },
        variants: [
          {
            // Large areas of the main tone are tiring to look at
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
      MuiChip: {
        variants: [
          {
            props: { variant: 'filled', color: 'primary' },
            style: ({ theme }) => ({
              backgroundColor: theme.vars?.palette.primary.container,
              color: theme.vars?.palette.primary.onContainer,
            }),
          },
        ],
      },
    },
  })
}
