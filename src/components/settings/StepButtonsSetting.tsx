import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import type { StepButtonsSettingProps } from '@/types/components'

const StepButtonsSetting = ({ isOn, onChange }: StepButtonsSettingProps) => {
  const t = useTranslations('settings')
  const helpId = useId()

  return (
    <FormControl>
      <FormControlLabel
        control={
          <Switch
            checked={isOn}
            onChange={({ target }) => onChange(target.checked)}
            slotProps={{ input: { 'aria-describedby': helpId } }}
          />
        }
        label={t('stepButtons')}
        labelPlacement='start'
        sx={{ justifyContent: 'space-between', ml: 0 }}
      />
      <FormHelperText id={helpId} sx={{ mt: 0, mx: 0 }}>
        {t('stepButtonsHelp')}
      </FormHelperText>
    </FormControl>
  )
}

export default StepButtonsSetting
