import { useColorScheme } from '@mui/material/styles'
import { useEffect } from 'react'
import type { ThemeModeSyncProps } from '@/types/components'

/** MUI only takes the mode from its own hook, inside the ThemeProvider. */
const ThemeModeSync = ({ mode }: ThemeModeSyncProps) => {
  const { setMode } = useColorScheme()
  useEffect(() => setMode(mode), [mode, setMode])

  return null
}

export default ThemeModeSync
