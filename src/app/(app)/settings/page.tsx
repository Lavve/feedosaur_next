import { Box, Typography } from '@mui/material'
import type { Metadata } from 'next'
import ShortcutList from '@/components/articles/ShortcutList'
import SignOutButton from '@/components/auth/SignOutButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import ReadingSettings from '@/components/settings/ReadingSettings'
import { requireUser } from '@/lib/auth/session'
import { getUserSettings } from '@/lib/db/userSettings'

export const metadata: Metadata = { title: 'Settings' }

const SettingsPage = async () => {
  const user = await requireUser()
  return (
    <PageContent>
      <PageHeader title='Settings' />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap>{user.name}</Typography>
          <Typography variant='body2' color='secondary' noWrap>
            {user.email}
          </Typography>
        </Box>
        <SignOutButton />
      </Box>
      <ReadingSettings settings={getUserSettings(user.id)} />
      <Typography component='h2' variant='h6'>
        Keyboard shortcuts
      </Typography>
      <ShortcutList />
    </PageContent>
  )
}

export default SettingsPage
