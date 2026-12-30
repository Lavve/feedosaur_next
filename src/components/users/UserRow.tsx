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
          {isSelf && <Chip label={t('you')} size='small' />}
          {user.isDisabled && <Chip label={t('disabled')} size='small' />}
          {!user.isDisabled && !user.hasPassword && (
            <Chip
              label={t(user.needsNewLink ? 'linkExpired' : 'invited')}
              size='small'
            />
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
