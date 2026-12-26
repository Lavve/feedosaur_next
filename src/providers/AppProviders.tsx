'use client'

import { CssBaseline } from '@mui/material'
import { SnackbarProvider } from 'notistack'
import AppearanceProvider from '@/providers/AppearanceProvider'
import type { AppearanceProviderProps } from '@/types/components'

const AppProviders = ({
  initialAppearance,
  children,
}: AppearanceProviderProps) => (
  <AppearanceProvider initialAppearance={initialAppearance}>
    <CssBaseline enableColorScheme />
    <SnackbarProvider
      maxSnack={3}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      {children}
    </SnackbarProvider>
  </AppearanceProvider>
)

export default AppProviders
