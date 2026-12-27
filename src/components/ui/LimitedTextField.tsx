import { Box, TextField } from '@mui/material'
import type { LimitedTextFieldProps } from '@/types/components'

const LimitedTextField = ({
  value,
  maxLength,
  helperText,
  slotProps,
  ...props
}: LimitedTextFieldProps) => (
  <TextField
    {...props}
    value={value}
    helperText={
      <Box
        component='span'
        sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
      >
        <span>{helperText}</span>
        <span>
          {value.length}/{maxLength}
        </span>
      </Box>
    }
    slotProps={{
      ...slotProps,
      htmlInput: { ...slotProps?.htmlInput, maxLength },
    }}
  />
)

export default LimitedTextField
