import { Logout } from '@mui/icons-material'
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import SignOutDialog from '@/components/auth/SignOutDialog'
import { useSignOut } from '@/hooks/auth/useSignOut'
import type { SignOutItemProps } from '@/types/components'

const SignOutItem = ({ isNarrow }: SignOutItemProps) => {
  const t = useTranslations('auth')
  const { ask, dialog } = useSignOut()

  return (
    <ListItem disablePadding>
      <Tooltip title={isNarrow ? t('signOut') : ''} placement='right'>
        <ListItemButton
          component='button'
          onClick={ask}
          sx={{ px: isNarrow ? 1.5 : 1, minHeight: 48, borderRadius: 1 }}
        >
          <ListItemIcon
            sx={{ minWidth: isNarrow ? 0 : 40, color: 'primary.main' }}
          >
            <Logout />
          </ListItemIcon>
          <ListItemText
            primary={t('signOut')}
            sx={{ display: isNarrow ? 'none' : 'block' }}
          />
        </ListItemButton>
      </Tooltip>
      <SignOutDialog {...dialog} />
    </ListItem>
  )
}

export default SignOutItem
