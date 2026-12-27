import { Badge } from '@mui/material'
import type { NavIconProps } from '@/types/components'

const MAX_COUNT = 999

const NavIcon = ({ count, isError, hasDot, children }: NavIconProps) => (
  <Badge
    badgeContent={hasDot ? undefined : count}
    max={MAX_COUNT}
    variant={hasDot ? 'dot' : 'standard'}
    color={hasDot ? 'info' : isError ? 'error' : 'primary'}
    aria-hidden
    sx={{
      '& .MuiBadge-badge': {
        top: { xs: 5, md: 0 },
        ...(!isError &&
          !hasDot && {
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
