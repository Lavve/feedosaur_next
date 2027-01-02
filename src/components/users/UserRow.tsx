import { PersonOutlined } from '@mui/icons-material'
import {
  Chip,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import type { UserRowProps } from '@/types/components'

const UserRow = ({ user, isSelf }: UserRowProps) => {
  const t = useTranslations('users')

  return (
    <ListItem disablePadding>
      <ListItemButton
        href={isSelf ? ROUTES.profile : ROUTES.editUser(user.id)}
        sx={{ gap: 1, px: 1, mx: -1, borderRadius: 1 }}
      >
        <ListItemIcon
          sx={{
            minWidth: 24,
            p: 0.5,
            borderRadius: '999px',
            border: '1px solid',
            borderColor: isSelf ? 'primary.main' : undefined,
            color: isSelf ? 'primary.main' : undefined,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <PersonOutlined color={isSelf ? 'primary' : 'inherit'} />
        </ListItemIcon>
        <ListItemText
          primary={
            <>
              {user.name}
              {isSelf && <Chip label={t('you')} size='small' />}
              {user.role === 'admin' && (
                <Chip label={t('roles.admin')} color='primary' size='small' />
              )}
              {user.isDisabled && <Chip label={t('disabled')} size='small' />}
              {!user.isDisabled && !user.hasPassword && (
                <Chip
                  label={t(user.needsNewLink ? 'linkExpired' : 'invited')}
                  size='small'
                />
              )}
            </>
          }
          secondary={user.email}
          slotProps={{
            primary: {
              sx: {
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                columnGap: 1,
                rowGap: 0.5,
              },
            },
          }}
          sx={{ overflowWrap: 'anywhere' }}
        />
      </ListItemButton>
    </ListItem>
  )
}

export default UserRow
