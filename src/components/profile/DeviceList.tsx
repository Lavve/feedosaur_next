'use client'

import { Box, Button, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import DeviceRow from '@/components/profile/DeviceRow'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useSignOutDevice } from '@/hooks/profile/useSignOutDevice'
import type { DeviceListProps } from '@/types/components'

const DeviceList = ({ devices, now }: DeviceListProps) => {
  const t = useTranslations('profile')
  const { device, isAsking, isPending, ask, cancel, confirm } =
    useSignOutDevice()
  const name = device?.name ?? t('unknownDevice')

  return (
    <Box component='section'>
      <Typography component='h2' variant='h6'>
        {t('devices')}
      </Typography>
      <List disablePadding>
        {devices.map(item => (
          <DeviceRow
            key={item.id}
            device={item}
            now={now}
            isPending={isPending}
            onSignOut={ask}
          />
        ))}
      </List>
      {devices.length > 2 && (
        <Button
          variant='outlined'
          color='error'
          onClick={() => ask(null)}
          disabled={isPending}
          sx={{ mt: 2 }}
        >
          {t('signOutOthers')}
        </Button>
      )}
      <ConfirmDialog
        isOpen={isAsking}
        title={device ? t('signOutTitle', { name }) : t('signOutOthersTitle')}
        text={t(device ? 'signOutText' : 'signOutOthersText')}
        confirmLabel={t('signOut')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </Box>
  )
}

export default DeviceList
