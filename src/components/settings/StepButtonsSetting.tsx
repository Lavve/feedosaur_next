import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { STEP_BUTTONS } from '@/constants/userSettings'
import type { StepButtonsSettingProps } from '@/types/components'
import type { StepButtons } from '@/types/userSettings'

const StepButtonsSetting = ({ value, onChange }: StepButtonsSettingProps) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={t('stepButtons')}
      helperText={t('stepButtonsHelp')}
      value={value}
      onChange={({ target }) => onChange(target.value as StepButtons)}
    >
      {STEP_BUTTONS.map(choice => (
        <MenuItem key={choice} value={choice}>
          {t(`stepButtonsChoices.${choice}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default StepButtonsSetting
