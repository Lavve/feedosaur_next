import { MenuItem, TextField } from '@mui/material'
import type { CleanupSelectProps } from '@/types/components'

const NO_LIMIT = 'none'

const CleanupSelect = ({
  label,
  help,
  choices,
  value,
  getText,
  onChange,
}: CleanupSelectProps) => (
  <TextField
    select
    fullWidth
    label={label}
    helperText={help}
    value={value ?? NO_LIMIT}
    onChange={({ target }) =>
      onChange(target.value === NO_LIMIT ? null : Number(target.value))
    }
  >
    {choices.map(choice => (
      <MenuItem key={choice} value={choice ?? NO_LIMIT}>
        {getText(choice)}
      </MenuItem>
    ))}
  </TextField>
)

export default CleanupSelect
