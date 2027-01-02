import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { SwipeSettingProps } from '@/types/components'
import type { CornerAction } from '@/types/userSettings'

const SwipeSetting = <T extends CornerAction>({
  label,
  help,
  actions,
  value,
  onChange,
}: SwipeSettingProps<T>) => {
  const t = useTranslations('settings')

  return (
    <TextField
      select
      fullWidth
      label={label}
      helperText={help}
      value={value}
      onChange={({ target }) => onChange(target.value as T)}
    >
      {actions.map((action: CornerAction) => (
        <MenuItem key={action} value={action}>
          {t(`swipeActions.${action}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default SwipeSetting
