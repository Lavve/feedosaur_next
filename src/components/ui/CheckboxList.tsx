import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
} from '@mui/material'
import { useId } from 'react'
import type { CheckboxListProps } from '@/types/components'

const CheckboxList = ({
  label,
  items,
  chosen,
  help,
  error,
  onChange,
}: CheckboxListProps) => {
  const labelId = useId()

  return (
    <FormControl component='fieldset' error={error !== null}>
      <FormLabel component='legend' id={labelId}>
        {label}
      </FormLabel>
      <FormGroup role='group' aria-labelledby={labelId}>
        {items.map(({ id, name }) => (
          <FormControlLabel
            key={id}
            label={name}
            control={
              <Checkbox
                checked={chosen.includes(id)}
                onChange={({ target }) =>
                  onChange(
                    target.checked
                      ? [...chosen, id]
                      : chosen.filter(item => item !== id)
                  )
                }
              />
            }
            sx={{ overflowWrap: 'anywhere' }}
          />
        ))}
      </FormGroup>
      {(error ?? help) && (
        <FormHelperText sx={{ mx: 0 }}>{error ?? help}</FormHelperText>
      )}
    </FormControl>
  )
}

export default CheckboxList
