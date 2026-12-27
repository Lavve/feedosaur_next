import { Paper, Typography } from '@mui/material'
import type { StatSectionProps } from '@/types/components'

const StatSection = ({ icon, title, text, children }: StatSectionProps) => (
  <Paper component='section' variant='outlined' sx={{ p: 2 }}>
    <Typography
      component='h2'
      variant='subtitle1'
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        fontWeight: 600,
        '& svg': { fontSize: 20, color: 'primary.main' },
      }}
    >
      {icon}
      {title}
    </Typography>
    {text && (
      <Typography variant='body2' color='secondary' sx={{ mt: 0.5 }}>
        {text}
      </Typography>
    )}
    {children}
  </Paper>
)

export default StatSection
