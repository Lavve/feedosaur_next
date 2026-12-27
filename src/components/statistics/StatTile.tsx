import { WarningAmber } from '@mui/icons-material'
import { Paper, Typography } from '@mui/material'
import { PRIMARY_COLORS } from '@/constants/theme'
import type { StatTileProps } from '@/types/components'

const StatTile = ({
  icon,
  label,
  value,
  color,
  hasProblem,
  children,
}: StatTileProps) => {
  const { light, dark } = PRIMARY_COLORS[color]
  const look = hasProblem
    ? {
        color: 'error.main',
        borderColor: 'error.main',
        backgroundColor:
          'color-mix(in srgb, var(--mui-palette-error-main) 12%, transparent)',
      }
    : {
        color: `light-dark(${light.onContainer}, ${dark.onContainer})`,
        borderColor: 'transparent',
        backgroundColor: `light-dark(${light.container}, ${dark.container})`,
      }

  return (
    <Paper variant='outlined' sx={{ flex: 1, minWidth: 0, p: 2, ...look }}>
      <Typography
        component='h2'
        variant='body2'
        color='inherit'
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          '& svg': { fontSize: 20 },
        }}
      >
        {hasProblem ? <WarningAmber /> : icon}
        {label}
      </Typography>
      <Typography variant='h5' component='p' color='inherit' sx={{ my: 0.25 }}>
        {value}
      </Typography>
      <Typography variant='body2' color='inherit'>
        {children}
      </Typography>
    </Paper>
  )
}

export default StatTile
