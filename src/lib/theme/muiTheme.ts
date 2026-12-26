import { createTheme } from '@mui/material/styles'
import {
  APP_FONT_FAMILY,
  DARK_COLORS,
  LIGHT_COLORS,
  PRIMARY_COLORS,
  type PrimaryColor,
} from '@/constants/theme'

const createPalette = (
  colors: typeof DARK_COLORS | typeof LIGHT_COLORS,
  primary: string
) => ({
  primary: { main: primary, contrastText: colors.ON_COLOR },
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
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, minHeight: 44 },
        },
      },
    },
  })
}
