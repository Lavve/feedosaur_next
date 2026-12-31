import { TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { CodeFieldProps } from '@/types/components'

const CodeField = ({
  isRecovery = false,
  value,
  onChange,
  autoFocus,
  error,
}: CodeFieldProps) => {
  const t = useTranslations('auth')

  return (
    <TextField
      name='code'
      label={t(isRecovery ? 'recoveryCode' : 'code')}
      value={value}
      onChange={onChange}
      autoComplete={isRecovery ? 'off' : 'one-time-code'}
      autoFocus={autoFocus}
      required
      fullWidth
      error={Boolean(error)}
      helperText={error ?? t(isRecovery ? 'recoveryCodeHelp' : 'codeHelp')}
      slotProps={{
        htmlInput: {
          inputMode: isRecovery ? 'text' : 'numeric',
          autoCapitalize: 'characters',
          spellCheck: false,
        },
      }}
    />
  )
}

export default CodeField
