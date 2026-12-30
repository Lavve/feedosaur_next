import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { CleanupFieldProps } from '@/types/components'

const CleanupField = ({ skipsEmpty, onChange }: CleanupFieldProps) => {
  const t = useTranslations('notifications')
  const value = skipsEmpty ? 'deleted' : 'always'

  return (
    <TextField
      select
      label={t('cleanupSends')}
      value={value}
      helperText={t(`cleanupHelp.${value}`)}
      onChange={({ target }) => onChange(target.value === 'deleted')}
    >
      <MenuItem value='deleted'>{t('cleanupChoices.deleted')}</MenuItem>
      <MenuItem value='always'>{t('cleanupChoices.always')}</MenuItem>
    </TextField>
  )
}

export default CleanupField
