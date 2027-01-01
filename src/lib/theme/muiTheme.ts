import { createTheme, type Theme } from '@mui/material/styles'
import Link from 'next/link'
import {
  DARK_COLORS,
  FONTS,
  LIGHT_COLORS,
  PRIMARY_COLORS,
  SELECTED_BACKGROUND,
} from '@/constants/theme'
import type { Corners, Font, PrimaryColor } from '@/types/theme'
import { getCornerRadius } from '@/utils/getCornerRadius'

type PrimaryTones = (typeof PRIMARY_COLORS)[PrimaryColor]['dark' | 'light']

const createPalette = (
  colors: typeof DARK_COLORS | typeof LIGHT_COLORS,
  primary: PrimaryTones
) => ({
  primary: { ...primary, contrastText: colors.ON_COLOR },
  secondary: { main: colors.TEXT_SECONDARY, contrastText: colors.ON_COLOR },
  error: {
    main: colors.ERROR,
    contrastText: colors.ON_COLOR,
    container: colors.ERROR_CONTAINER,
    onContainer: '#FFFFFF',
  },
  warning: { main: colors.WARNING, contrastText: colors.ON_COLOR },
  info: {
    main: colors.NEWS,
    dark: colors.NEWS_TEXT,
    contrastText: colors.ON_COLOR,
  },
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

const createFloatingStyle = ({ theme }: { theme: Theme }) => ({
  // Without the lighter grey that MUI adds in dark mode
  backgroundImage: 'none',
  border: `1px solid ${theme.vars?.palette.divider}`,
})

const createFilledStyle = (theme: Theme, color: 'primary' | 'error') => {
  const { container, onContainer } = theme.vars?.palette[color] ?? {}
  return {
    backgroundColor: container,
    color: onContainer,
    '&:hover': {
      backgroundColor: `color-mix(in srgb, ${container}, ${onContainer} 12%)`,
    },
  }
}

export const createAppTheme = (
  primaryColor: PrimaryColor,
  font: Font,
  corners: Corners
) => {
  const primary = PRIMARY_COLORS[primaryColor]
  const radius = getCornerRadius(corners)
  return createTheme({
    cssVariables: { colorSchemeSelector: 'data' },
    colorSchemes: {
      dark: { palette: createPalette(DARK_COLORS, primary.dark) },
      light: { palette: createPalette(LIGHT_COLORS, primary.light) },
    },
    shape: { borderRadius: radius.box },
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
          root: {
            textTransform: 'none',
            fontWeight: 600,
            minHeight: 44,
            borderRadius: radius.button,
          },
        },
        variants: (['primary', 'error'] as const).map(color => ({
          props: { variant: 'contained' as const, color },
          style: ({ theme }: { theme: Theme }) =>
            createFilledStyle(theme, color),
        })),
      },
      MuiIconButton: {
        variants: [
          {
            props: { color: 'tinted' },
            style: ({ theme }) => {
              const { primary, action } = theme.vars?.palette ?? {}
              const getTint = (percent: number) =>
                `color-mix(in srgb, ${primary?.main} ${percent}%, transparent)`
              return {
                color: primary?.main,
                backgroundColor: getTint(12),
                borderRadius: radius.button,
                '&:hover': { backgroundColor: getTint(24) },
                '&.Mui-disabled': {
                  backgroundColor: action?.disabledBackground,
                },
              }
            },
          },
        ],
      },
      MuiFab: {
        styleOverrides: {
          root: ({ theme }) => {
            const { action } = theme.vars?.palette ?? {}
            return {
              ...createFilledStyle(theme, 'primary'),
              '&.Mui-disabled': {
                color: action?.disabled,
                backgroundColor: action?.disabledBackground,
              },
            }
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: createFloatingStyle,
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: createFloatingStyle,
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: createFloatingStyle,
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            '&.Mui-selected, &.Mui-selected:hover': {
              backgroundColor: SELECTED_BACKGROUND,
            },
            '&.Mui-selected.Mui-focusVisible': {
              backgroundColor: SELECTED_BACKGROUND,
              outline: '2px solid var(--mui-palette-primary-main)',
              outlineOffset: -2,
            },
          },
        },
      },
      MuiToggleButtonGroup: {
        styleOverrides: { root: { borderRadius: radius.button } },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            textTransform: 'none',
            fontWeight: 600,
            minHeight: 44,
            paddingInline: 16,
            borderRadius: radius.button,
            '&.Mui-selected': createFilledStyle(theme, 'primary'),
          }),
        },
      },
      MuiTab: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, minWidth: 0 },
        },
      },
      MuiBadge: {
        styleOverrides: { standard: { borderRadius: radius.box } },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: radius.box } },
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
              color:
                theme.vars?.palette[color][color === 'info' ? 'dark' : 'main'],
            }),
          })),
        ],
      },
    },
  })
}
