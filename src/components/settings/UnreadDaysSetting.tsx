import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { NEW_FEED_UNREAD_DAYS } from '@/constants/userSettings'
import type { UnreadDaysSettingProps } from '@/types/components'

const UnreadDaysSetting = ({ value, onChange }: UnreadDaysSettingProps) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={t('unreadInNewFeeds')}
      value={value}
      onChange={({ target }) => onChange(Number(target.value))}
    >
      {NEW_FEED_UNREAD_DAYS.map(days => (
        <MenuItem key={days} value={days}>
          {t('unreadInNewFeedsDays', { count: days })}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default UnreadDaysSetting
