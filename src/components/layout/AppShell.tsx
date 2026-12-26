import { Box } from '@mui/material'
import AppNav from '@/components/layout/AppNav'
import { getCurrentUser } from '@/lib/auth/session'
import { getCounts } from '@/lib/db/counts'
import { getActivePlugins } from '@/lib/db/plugins'
import CountsProvider from '@/providers/CountsProvider'
import PluginsProvider from '@/providers/PluginsProvider'
import type { Counts } from '@/types/articles'
import type { ChildrenProps } from '@/types/components'

/** Used for a moment when the page is about to send the visitor to sign-in. */
const NO_COUNTS: Counts = { categories: [], saved: 0, failingFeeds: 0 }

/** The menu is at the bottom on a phone, and at the side on a wide screen. */
const AppShell = async ({ children }: ChildrenProps) => {
  const user = await getCurrentUser()
  return (
    <PluginsProvider plugins={user ? getActivePlugins() : []}>
      <CountsProvider initialCounts={user ? getCounts(user.id) : NO_COUNTS}>
        <Box
          sx={{
            height: '100dvh',
            display: 'flex',
            flexDirection: { xs: 'column-reverse', md: 'row' },
          }}
        >
          <AppNav />
          <Box
            component='main'
            sx={{ flex: 1, minWidth: 0, overflowY: 'auto' }}
          >
            {children}
          </Box>
        </Box>
      </CountsProvider>
    </PluginsProvider>
  )
}

export default AppShell
