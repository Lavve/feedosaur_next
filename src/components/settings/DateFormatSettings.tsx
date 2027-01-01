import { MenuItem, TextField } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { CLOCK_FORMATS, DATE_FORMATS } from '@/constants/userSettings'
import type { DateFormatSettingsProps } from '@/types/components'
import type { ClockFormat, DateFormat } from '@/types/userSettings'
import { formatClock, formatDate } from '@/utils/dateFormat'

/** The day cannot be mistaken for the month. */
const EXAMPLE = Date.UTC(2026, 11, 31, 14, 30)

const DateFormatSettings = ({ value, onChange }: DateFormatSettingsProps) => {
  const t = useTranslations('settings')
  const locale = useLocale()

  return (
    <>
      <TextField
        select
        fullWidth
        label={t('dateFormat')}
        value={value.dateFormat}
        onChange={({ target }) =>
          onChange({ dateFormat: target.value as DateFormat })
        }
      >
        {DATE_FORMATS.map(dateFormat => (
          <MenuItem key={dateFormat} value={dateFormat}>
            {formatDate(locale, { ...value, dateFormat }, EXAMPLE, 'UTC')}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        fullWidth
        label={t('clockFormat')}
        value={value.clockFormat}
        onChange={({ target }) =>
          onChange({ clockFormat: target.value as ClockFormat })
        }
      >
        {CLOCK_FORMATS.map(clockFormat => (
          <MenuItem key={clockFormat} value={clockFormat}>
            {formatClock({ ...value, clockFormat }, EXAMPLE, 'UTC')}
          </MenuItem>
        ))}
      </TextField>
    </>
  )
}

export default DateFormatSettings
