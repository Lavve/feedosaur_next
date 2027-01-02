import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import SendTimeField from '@/components/notifications/SendTimeField'
import {
  ARTICLE_FREQUENCIES,
  DEFAULT_SEND_MINUTE,
} from '@/constants/notifications'
import type { FrequencyFieldProps } from '@/types/components'
import type { ArticleFrequency } from '@/types/notifications'

const CHOICES = [
  ...(Object.keys(ARTICLE_FREQUENCIES) as ArticleFrequency[]),
  'time',
] as const

const FrequencyField = ({
  frequency,
  sendMinute,
  timeZone,
  onChange,
}: FrequencyFieldProps) => {
  const t = useTranslations('notifications')
  const value = sendMinute === null ? frequency : 'time'

  const choose = (choice: (typeof CHOICES)[number]) =>
    onChange(
      choice === 'time'
        ? { frequency: 'day', sendMinute: DEFAULT_SEND_MINUTE }
        : { frequency: choice, sendMinute: null }
    )

  return (
    <>
      <TextField
        select
        label={t('frequency')}
        value={value}
        helperText={t(`frequencyHelp.${value}`)}
        onChange={({ target }) => choose(target.value as typeof value)}
      >
        {CHOICES.map(item => (
          <MenuItem key={item} value={item}>
            {t(`frequencies.${item}`)}
          </MenuItem>
        ))}
      </TextField>
      {sendMinute !== null && (
        <SendTimeField
          value={sendMinute}
          timeZone={timeZone}
          onChange={minute => onChange({ frequency, sendMinute: minute })}
        />
      )}
    </>
  )
}

export default FrequencyField
