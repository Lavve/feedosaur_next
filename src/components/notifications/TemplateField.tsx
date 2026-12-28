import { useTranslations } from 'next-intl'
import LimitedTextField from '@/components/ui/LimitedTextField'
import type { TemplateFieldProps } from '@/types/components'

const TemplateField = ({
  label,
  value,
  maxLength,
  unknownVariable,
  isMultiline = false,
  inputRef,
  onChange,
  onFocus,
}: TemplateFieldProps) => {
  const t = useTranslations('notifications.errors')

  return (
    <LimitedTextField
      label={label}
      value={value}
      maxLength={maxLength}
      multiline={isMultiline}
      minRows={isMultiline ? 3 : undefined}
      inputRef={inputRef}
      onChange={({ target }) => onChange(target.value)}
      onFocus={onFocus}
      error={unknownVariable !== null}
      helperText={
        unknownVariable && t('unknownVariable', { variable: unknownVariable })
      }
    />
  )
}

export default TemplateField
