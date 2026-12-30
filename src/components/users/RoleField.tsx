import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { USER_ROLES } from '@/constants/auth'
import type { UserRole } from '@/types/auth'
import type { RoleFieldProps } from '@/types/components'

const RoleField = ({ value, onChange }: RoleFieldProps) => {
  const t = useTranslations('users')

  return (
    <TextField
      select
      label={t('role')}
      value={value}
      onChange={({ target }) => onChange(target.value as UserRole)}
      helperText={t(`roleHelp.${value}`)}
    >
      {USER_ROLES.map(role => (
        <MenuItem key={role} value={role}>
          {t(`roles.${role}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default RoleField
