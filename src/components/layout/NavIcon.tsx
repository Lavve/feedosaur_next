import { Badge } from '@mui/material'
import type { NavIconProps } from '@/types/components'

const MAX_COUNT = 999

const NavIcon = ({
  count,
  isError,
  hasDot,
  badgeRight = -8,
  children,
}: NavIconProps) => {
  const color = isError ? 'error' : 'primary'

  return (
    <Badge
      badgeContent={hasDot ? undefined : count}
      max={MAX_COUNT}
      variant={hasDot ? 'dot' : 'standard'}
      color={hasDot ? 'info' : color}
      aria-hidden
      sx={{
        '& > .MuiBadge-badge': {
          top: { xs: 5, md: 0 },
          ...(!hasDot && {
            color: `${color}.onContainer`,
            backgroundColor: `${color}.container`,
            fontWeight: 600,
            right: badgeRight,
          }),
        },
      }}
    >
      {children}
    </Badge>
  )
}

export default NavIcon
