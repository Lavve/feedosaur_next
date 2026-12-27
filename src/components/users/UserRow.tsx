import {
  Chip,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import type { UserRowProps } from '@/types/components'

const UserRow = ({ user, isSelf }: UserRowProps) => {
  const t = useTranslations('users')

  return (
    <ListItem divider disablePadding>
      <ListItemButton
        href={isSelf ? ROUTES.profile : ROUTES.editUser(user.id)}
        sx={{ px: 1, gap: 1 }}
      >
        <ListItemText
          primary={user.name}
          secondary={user.email}
          slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
        />
        <Stack direction='row' sx={{ gap: 0.5, flexShrink: 0 }}>
          {user.isDisabled && (
            <Chip label={t('disabled')} color='error' size='small' />
          )}
          {!user.isDisabled && !user.hasPassword && (
            <Chip label={t('invited')} size='small' />
          )}
          {user.role === 'admin' && (
            <Chip label={t('roles.admin')} color='primary' size='small' />
          )}
        </Stack>
      </ListItemButton>
    </ListItem>
  )
}

export default UserRow
