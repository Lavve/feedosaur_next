import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { SWIPE_ACTIONS } from '@/constants/swipe'
import type { SwipeSettingProps } from '@/types/components'
import type { SwipeAction } from '@/types/userSettings'

const SwipeSetting = ({ label, help, value, onChange }: SwipeSettingProps) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={label}
      helperText={help}
      value={value}
      onChange={({ target }) => onChange(target.value as SwipeAction)}
    >
      {SWIPE_ACTIONS.map(action => (
        <MenuItem key={action} value={action}>
          {t(`swipeActions.${action}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default SwipeSetting
