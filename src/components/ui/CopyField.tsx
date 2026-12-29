import { ContentCopy } from '@mui/icons-material'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import { useCopy } from '@/hooks/useCopy'
import type { CopyFieldProps } from '@/types/components'

const CopyField = ({
  label,
  value,
  copyLabel,
  copiedText,
  isCode,
}: CopyFieldProps) => {
  const { inputRef, copy } = useCopy(copiedText)

  return (
    <TextField
      fullWidth
      multiline={isCode}
      label={label}
      value={value}
      inputRef={inputRef}
      onFocus={({ target }) => target.select()}
      slotProps={{
        input: {
          readOnly: true,
          sx: isCode
            ? { fontFamily: 'monospace', fontSize: '0.875rem' }
            : undefined,
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton onClick={copy} edge='end' aria-label={copyLabel}>
                <ContentCopy />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default CopyField
