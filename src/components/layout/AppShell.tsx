import { Box } from '@mui/material'
import AppNav from '@/components/layout/AppNav'
import type { ChildrenProps } from '@/types/components'

/** The menu is at the bottom on a phone, and at the side on a wide screen. */
const AppShell = ({ children }: ChildrenProps) => (
  <Box
    sx={{
      height: '100dvh',
      display: 'flex',
      flexDirection: { xs: 'column-reverse', md: 'row' },
    }}
  >
    <AppNav />
    <Box component='main' sx={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
      {children}
    </Box>
  </Box>
)

export default AppShell
