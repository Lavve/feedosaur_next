'use client'

import { DevicesOutlined } from '@mui/icons-material'
import { Button, List } from '@mui/material'
import { useTranslations } from 'next-intl'
import DeviceRow from '@/components/profile/DeviceRow'
import SettingGroup from '@/components/settings/SettingGroup'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useSignOutDevice } from '@/hooks/profile/useSignOutDevice'
import type { DeviceListProps } from '@/types/components'

const DeviceList = ({ devices, now }: DeviceListProps) => {
  const t = useTranslations('profile')
  const { device, isAsking, isPending, ask, cancel, confirm } =
    useSignOutDevice()
  const name = device?.name ?? t('unknownDevice')

  return (
    <SettingGroup
      icon={<DevicesOutlined />}
      title={t('devices')}
      action={
        devices.length > 2 && (
          <Button
            variant='outlined'
            color='error'
            onClick={() => ask(null)}
            disabled={isPending}
          >
            {t('signOutOthers')}
          </Button>
        )
      }
    >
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
      <ConfirmDialog
        isOpen={isAsking}
        title={device ? t('signOutTitle', { name }) : t('signOutOthersTitle')}
        text={t(device ? 'signOutText' : 'signOutOthersText')}
        confirmLabel={t('signOut')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </SettingGroup>
  )
}

export default DeviceList
