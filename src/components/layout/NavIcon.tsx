import { Badge } from '@mui/material'
import type { NavIconProps } from '@/types/components'

const MAX_COUNT = 999

const NavIcon = ({ count, isError, children }: NavIconProps) => (
  <Badge
    badgeContent={count}
    max={MAX_COUNT}
    color={isError ? 'error' : 'primary'}
    aria-hidden
    sx={
      isError
        ? undefined
        : {
            '& .MuiBadge-badge': {
              color: 'primary.onContainer',
              backgroundColor: 'primary.container',
              right: -8,
            },
          }
    }
  >
    {children}
  </Badge>
)

export default NavIcon
