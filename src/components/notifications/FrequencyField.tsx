import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ARTICLE_FREQUENCIES } from '@/constants/notifications'
import type { FrequencyFieldProps } from '@/types/components'
import type { ArticleFrequency } from '@/types/notifications'

const FREQUENCIES = Object.keys(ARTICLE_FREQUENCIES) as ArticleFrequency[]

const FrequencyField = ({ value, onChange }: FrequencyFieldProps) => {
  const t = useTranslations('notifications')

  return (
    <TextField
      select
      label={t('frequency')}
      value={value}
      helperText={t(`frequencyHelp.${value}`)}
      onChange={({ target }) => onChange(target.value as ArticleFrequency)}
    >
      {FREQUENCIES.map(item => (
        <MenuItem key={item} value={item}>
          {t(`frequencies.${item}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default FrequencyField
