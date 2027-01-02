import { ComputerOutlined, SmartphoneOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import SignOutButton from '@/components/auth/SignOutButton'
import DetailRow from '@/components/settings/DetailRow'
import RelativeTime from '@/components/ui/RelativeTime'
import { SESSION_TOUCH_INTERVAL_MS } from '@/constants/auth'
import { useLocalDate } from '@/hooks/useLocalDate'
import type { DeviceRowProps } from '@/types/components'
import { isPhoneName } from '@/utils/deviceName'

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
    <DetailRow
      icon={isPhoneName(name) ? <SmartphoneOutlined /> : <ComputerOutlined />}
      title={name}
      text={getActivity()}
    >
      {device.isCurrent ? (
        <SignOutButton />
      ) : (
        <Button
          color='error'
          variant='outlined'
          onClick={() => onSignOut(device)}
          disabled={isPending}
          aria-label={t('signOutNamed', { name })}
          sx={{ flexShrink: 0 }}
        >
          {t('signOut')}
        </Button>
      )}
    </DetailRow>
  )
}

export default memo(DeviceRow)
