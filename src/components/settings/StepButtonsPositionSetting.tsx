import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { STEP_BUTTONS_POSITIONS } from '@/constants/userSettings'
import type { StepButtonsPositionSettingProps } from '@/types/components'
import type { StepButtonsPosition } from '@/types/userSettings'

const StepButtonsPositionSetting = ({
  value,
  isDisabled,
  onChange,
}: StepButtonsPositionSettingProps) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={t('stepButtonsPosition')}
      value={value}
      disabled={isDisabled}
      onChange={({ target }) => onChange(target.value as StepButtonsPosition)}
    >
      {STEP_BUTTONS_POSITIONS.map(position => (
        <MenuItem key={position} value={position}>
          {t(`stepButtonsPositions.${position}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default StepButtonsPositionSetting
