import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from '@mui/material'
import { useId } from 'react'
import type { SwitchSettingProps } from '@/types/components'

const SwitchSetting = ({
  label,
  help,
  isOn,
  isDisabled,
  onChange,
}: SwitchSettingProps) => {
  const helpId = useId()

  return (
    <FormControl disabled={isDisabled}>
      <FormControlLabel
        control={
          <Switch
            checked={isOn}
            onChange={({ target }) => onChange(target.checked)}
            slotProps={{ input: { 'aria-describedby': help && helpId } }}
          />
        }
        label={label}
        labelPlacement='start'
        sx={{ justifyContent: 'space-between', ml: 0 }}
      />
      {help && (
        <FormHelperText id={helpId} sx={{ mt: 0, mx: 0 }}>
          {help}
        </FormHelperText>
      )}
    </FormControl>
  )
}

export default SwitchSetting
