import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { TIME_STYLES } from '@/constants/userSettings'
import type { TimeStyleSettingProps } from '@/types/components'
import type { TimeStyle } from '@/types/userSettings'

const TimeStyleSetting = ({ value, onChange }: TimeStyleSettingProps) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={t('timeStyle')}
      helperText={t(`timeStyleHelp.${value}`)}
      value={value}
      slotProps={{
        formHelperText: { sx: { '@media (hover: none)': { display: 'none' } } },
      }}
      onChange={({ target }) => onChange(target.value as TimeStyle)}
    >
      {TIME_STYLES.map(style => (
        <MenuItem key={style} value={style}>
          {t(`timeStyles.${style}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default TimeStyleSetting
