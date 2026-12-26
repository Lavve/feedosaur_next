'use client'

import { Box, Button, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import DeviceRow from '@/components/profile/DeviceRow'
import { useSignOutDevice } from '@/hooks/profile/useSignOutDevice'
import type { DeviceListProps } from '@/types/components'

/** Where the user is signed in. */
const DeviceList = ({ devices, now }: DeviceListProps) => {
  const t = useTranslations('profile')
  const { signOut, isPending } = useSignOutDevice()
  return (
    <Box component='section'>
      <Typography component='h2' variant='h6'>
        {t('devices')}
      </Typography>
      <List disablePadding>
        {devices.map(device => (
          <DeviceRow
            key={device.id}
            device={device}
            now={now}
            isPending={isPending}
            onSignOut={signOut}
          />
        ))}
      </List>
      {devices.length > 2 && (
        <Button
          variant='outlined'
          color='error'
          onClick={() => signOut(null)}
          disabled={isPending}
          sx={{ mt: 2 }}
        >
          {t('signOutOthers')}
        </Button>
      )}
    </Box>
  )
}

export default DeviceList
