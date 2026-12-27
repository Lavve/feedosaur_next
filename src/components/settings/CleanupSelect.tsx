import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { CleanupSelectProps } from '@/types/components'

const NEVER = 'never'

const CleanupSelect = ({
  label,
  choices,
  value,
  onChange,
}: CleanupSelectProps) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={label}
      value={value ?? NEVER}
      onChange={({ target }) =>
        onChange(target.value === NEVER ? null : Number(target.value))
      }
    >
      {choices.map(days => (
        <MenuItem key={days} value={days ?? NEVER}>
          {days === null ? t('never') : t('days', { count: days })}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default CleanupSelect
