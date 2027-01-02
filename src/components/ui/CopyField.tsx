import { ContentCopy } from '@mui/icons-material'
import { InputAdornment, TextField } from '@mui/material'
import TitledIconButton from '@/components/ui/TitledIconButton'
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
        htmlInput: {
          sx: isCode
            ? { fontFamily: 'monospace', fontSize: '0.875rem' }
            : undefined,
        },
        input: {
          readOnly: true,
          endAdornment: (
            <InputAdornment position='end'>
              <TitledIconButton onClick={copy} edge='end' title={copyLabel}>
                <ContentCopy />
              </TitledIconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default CopyField
