import { Badge } from '@mui/material'
import type { NavIconProps } from '@/types/components'

const MAX_COUNT = 999

const NavIcon = ({ count, isError, children }: NavIconProps) => (
  <Badge
    badgeContent={count}
    max={MAX_COUNT}
    color={isError ? 'error' : 'primary'}
    // The link says the number to screen readers
    aria-hidden
    sx={
      isError
        ? undefined
        : {
            '& .MuiBadge-badge': {
              color: 'primary.onContainer',
              backgroundColor: 'primary.container',
              // Long numbers would otherwise cover the icon
              right: -8,
            },
          }
    }
  >
    {children}
  </Badge>
)

export default NavIcon
