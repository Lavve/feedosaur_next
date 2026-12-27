import { Badge } from '@mui/material'
import type { NavIconProps } from '@/types/components'

const MAX_COUNT = 999

const NavIcon = ({ count, isError, children }: NavIconProps) => (
  <Badge
    badgeContent={count}
    max={MAX_COUNT}
    color={isError ? 'error' : 'primary'}
    aria-hidden
    sx={{
      '& .MuiBadge-badge': {
        top: { xs: 5, md: 0 },
        ...(!isError && {
          color: 'primary.onContainer',
          backgroundColor: 'primary.container',
          right: -8,
        }),
      },
    }}
  >
    {children}
  </Badge>
)

export default NavIcon
