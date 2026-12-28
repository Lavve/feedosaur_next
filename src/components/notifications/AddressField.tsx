import { TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { TARGET_URL_MAX_LENGTH } from '@/constants/notifications'
import type { TargetFieldsProps } from '@/types/components'

const AddressField = ({ fields, onChange }: TargetFieldsProps) => {
  const t = useTranslations('notifications')

  return (
    <TextField
      label={t('url')}
      type='url'
      autoComplete='off'
      value={fields.url}
      onChange={({ target }) => onChange({ url: target.value })}
      helperText={t('urlSecret')}
      slotProps={{ htmlInput: { maxLength: TARGET_URL_MAX_LENGTH } }}
    />
  )
}

export default AddressField
