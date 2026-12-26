'use client'

import { CssBaseline } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { SnackbarProvider } from 'notistack'
import { DEFAULT_PRIMARY_COLOR, DEFAULT_THEME_MODE } from '@/constants/theme'
import { createAppTheme } from '@/lib/theme/muiTheme'
import type { ChildrenProps } from '@/types/components'

const theme = createAppTheme(DEFAULT_PRIMARY_COLOR)

const AppProviders = ({ children }: ChildrenProps) => (
  <ThemeProvider theme={theme} defaultMode={DEFAULT_THEME_MODE}>
    <CssBaseline enableColorScheme />
    <SnackbarProvider
      maxSnack={3}
      autoHideDuration={3000}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      {children}
    </SnackbarProvider>
  </ThemeProvider>
)

export default AppProviders
