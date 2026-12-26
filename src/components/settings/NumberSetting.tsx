import { TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useNumberField } from '@/hooks/settings/useNumberField'
import type { NumberSettingProps } from '@/types/components'

/** Saved when the user leaves the field or presses Enter. */
const NumberSetting = ({ label, min, max, ...props }: NumberSettingProps) => {
  const t = useTranslations('settings')
  const { text, hasError, handleChange, handleKeyDown, save } = useNumberField({
    min,
    max,
    ...props,
  })
  return (
    <TextField
      label={label}
      value={text}
      onChange={handleChange}
      onBlur={save}
      onKeyDown={handleKeyDown}
      error={hasError}
      helperText={t('numberHelp', { min, max })}
      slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 9 } }}
      sx={{ maxWidth: { sm: 240 } }}
    />
  )
}

export default NumberSetting
