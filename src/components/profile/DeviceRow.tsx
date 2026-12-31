import { ComputerOutlined, SmartphoneOutlined } from '@mui/icons-material'
import { Button, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import SignOutButton from '@/components/auth/SignOutButton'
import RelativeTime from '@/components/ui/RelativeTime'
import { SESSION_TOUCH_INTERVAL_MS } from '@/constants/auth'
import { useLocalDate } from '@/hooks/useLocalDate'
import type { DeviceRowProps } from '@/types/components'

const PHONE = /Android|iOS/

const DeviceRow = ({ device, now, isPending, onSignOut }: DeviceRowProps) => {
  const t = useTranslations('profile')
  const name = device.name ?? t('unknownDevice')
  const date = useLocalDate(device.createdAt)

  const getActivity = () => {
    if (device.isCurrent) {
      return t('thisDevice', { date })
    }
    return now - device.lastSeenAt < SESSION_TOUCH_INTERVAL_MS
      ? t('usedRecently', { date })
      : t.rich('lastUsed', {
          time: () => <RelativeTime time={device.lastSeenAt} isLong />,
          date,
        })
  }

  return (
    <ListItem
      disableGutters
      divider
      sx={{
        gap: 1,
        '&:first-of-type': { pt: 0 },
        '&:last-of-type': { pb: 0, borderBottom: 0 },
      }}
    >
      <ListItemIcon sx={{ minWidth: 32 }}>
        {PHONE.test(name) ? <SmartphoneOutlined /> : <ComputerOutlined />}
      </ListItemIcon>
      <ListItemText primary={name} secondary={getActivity()} />
      {device.isCurrent ? (
        <SignOutButton />
      ) : (
        <Button
          color='error'
          onClick={() => onSignOut(device)}
          disabled={isPending}
          aria-label={t('signOutNamed', { name })}
          sx={{ flexShrink: 0 }}
        >
          {t('signOut')}
        </Button>
      )}
    </ListItem>
  )
}

export default memo(DeviceRow)
