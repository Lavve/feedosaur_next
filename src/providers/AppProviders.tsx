'use client'

import { CssBaseline } from '@mui/material'
import AppearanceProvider from '@/providers/AppearanceProvider'
import MessageProvider from '@/providers/MessageProvider'
import type { AppProvidersProps } from '@/types/components'

const AppProviders = ({
  initialAppearance,
  initialMessagePlace,
  children,
}: AppProvidersProps) => (
  <AppearanceProvider initialAppearance={initialAppearance}>
    <CssBaseline enableColorScheme />
    <MessageProvider initialPlace={initialMessagePlace}>
      {children}
    </MessageProvider>
  </AppearanceProvider>
)

export default AppProviders
