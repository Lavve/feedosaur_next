import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { SEND_TIME_STEP } from '@/constants/notifications'
import { DAY_MS, MINUTE_MS } from '@/constants/time'
import { useDeviceTimeZone } from '@/hooks/notifications/useDeviceTimeZone'
import { useTimeSettings } from '@/providers/TimeProvider'
import type { SendTimeFieldProps } from '@/types/components'
import { formatClock } from '@/utils/dateFormat'

const MINUTES = Array.from(
  { length: DAY_MS / MINUTE_MS / SEND_TIME_STEP },
  (_, index) => index * SEND_TIME_STEP
)

const SendTimeField = ({ value, timeZone, onChange }: SendTimeFieldProps) => {
  const t = useTranslations('notifications')
  const settings = useTimeSettings()
  const deviceZone = useDeviceTimeZone()
  const isMoved = timeZone !== null && timeZone !== deviceZone

  return (
    <TextField
      select
      label={t('sendTime')}
      value={value}
      helperText={
        deviceZone === null
          ? ' '
          : isMoved
            ? t('newTimeZone', { zone: deviceZone, current: timeZone })
            : t('timeZone', { zone: deviceZone })
      }
      onChange={({ target }) => onChange(Number(target.value))}
      slotProps={{
        select: {
          MenuProps: { slotProps: { paper: { sx: { maxHeight: 320 } } } },
        },
      }}
    >
      {MINUTES.map(minute => (
        <MenuItem key={minute} value={minute}>
          {formatClock(settings, minute * MINUTE_MS, 'UTC')}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default SendTimeField
