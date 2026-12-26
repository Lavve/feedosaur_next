'use client'

import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility'
import type { PasswordFieldProps } from '@/types/components'

const PasswordField = ({
  autoComplete,
  error,
  helperText,
}: PasswordFieldProps) => {
  const { isVisible, toggle } = usePasswordVisibility()
  return (
    <TextField
      name='password'
      label='Password'
      type={isVisible ? 'text' : 'password'}
      autoComplete={autoComplete}
      required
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
                aria-label={isVisible ? 'Hide password' : 'Show password'}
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
