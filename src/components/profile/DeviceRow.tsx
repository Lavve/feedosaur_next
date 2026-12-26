import Computer from '@mui/icons-material/ComputerOutlined'
import Smartphone from '@mui/icons-material/SmartphoneOutlined'
import {
  Button,
  Chip,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { SESSION_TOUCH_INTERVAL_MS } from '@/constants/auth'
import { useTimeText } from '@/hooks/useTimeText'
import type { DeviceRowProps } from '@/types/components'

const PHONE = /Android|iOS/

const DeviceRow = ({ device, now, isPending, onSignOut }: DeviceRowProps) => {
  const t = useTranslations('profile')
  const { formatTimeSince, formatDate } = useTimeText()
  const name = device.name ?? t('unknownDevice')
  const date = formatDate(device.createdAt)

  const getActivity = () => {
    if (device.isCurrent) {
      return t('signedIn', { date })
    }
    // Not saved more often than this
    return now - device.lastSeenAt < SESSION_TOUCH_INTERVAL_MS
      ? t('usedRecently', { date })
      : t('lastUsed', { time: formatTimeSince(device.lastSeenAt, now), date })
  }

  return (
    <ListItem disableGutters divider sx={{ gap: 1 }}>
      <ListItemIcon sx={{ minWidth: 32 }}>
        {PHONE.test(name) ? <Smartphone /> : <Computer />}
      </ListItemIcon>
      <ListItemText primary={name} secondary={getActivity()} />
      {device.isCurrent ? (
        <Chip label={t('thisDevice')} color='primary' size='small' />
      ) : (
        <Button
          color='error'
          onClick={() => onSignOut(device.id)}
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
