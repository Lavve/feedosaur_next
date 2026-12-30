'use client'

import { ThemeProvider } from '@mui/material/styles'
import { createContext, useContext, useMemo, useState } from 'react'
import ThemeModeSync from '@/components/layout/ThemeModeSync'
import { createAppTheme } from '@/lib/theme/muiTheme'
import type { AppearanceProviderProps } from '@/types/components'
import type { Appearance } from '@/types/theme'

const AppearanceContext = createContext<{
  appearance: Appearance
  setAppearance: (appearance: Appearance) => void
} | null>(null)

export const useAppearance = () => {
  const context = useContext(AppearanceContext)
  if (!context) {
    throw new Error('useAppearance must be used inside AppearanceProvider')
  }
  return context
}

const AppearanceProvider = ({
  initialAppearance,
  children,
}: AppearanceProviderProps) => {
  const [appearance, setAppearance] = useState(initialAppearance)
  const { primaryColor, font, corners, themeMode } = appearance
  const theme = useMemo(
    () => createAppTheme(primaryColor, font, corners),
    [primaryColor, font, corners]
  )
  const value = useMemo(() => ({ appearance, setAppearance }), [appearance])

  return (
    <AppearanceContext value={value}>
      {/* The account remembers the mode, so the browser should not */}
      <ThemeProvider
        theme={theme}
        defaultMode={initialAppearance.themeMode}
        storageManager={null}
      >
        <ThemeModeSync mode={themeMode} />
        {children}
      </ThemeProvider>
    </AppearanceContext>
  )
}

export default AppearanceProvider
