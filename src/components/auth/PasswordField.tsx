'use client'

import { Visibility, VisibilityOff } from '@mui/icons-material'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility'
import type { PasswordFieldProps } from '@/types/components'

const PasswordField = ({
  name = 'password',
  label,
  value,
  onChange,
  autoComplete,
  autoFocus,
  isOptional,
  error,
  helperText,
}: PasswordFieldProps) => {
  const t = useTranslations('auth')
  const { isVisible, toggle } = usePasswordVisibility()

  return (
    <TextField
      name={name}
      label={label ?? t('password')}
      value={value}
      onChange={onChange}
      type={isVisible ? 'text' : 'password'}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      required={!isOptional}
      fullWidth
      error={Boolean(error)}
      helperText={error ?? helperText}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                onClick={toggle}
                edge='end'
                aria-label={t(isVisible ? 'hidePassword' : 'showPassword')}
              >
                {isVisible ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default PasswordField
