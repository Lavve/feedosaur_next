import { Box, Divider, Paper, Typography } from '@mui/material'
import type { PageSectionProps } from '@/types/components'

const PageSection = ({
  icon,
  title,
  text,
  action,
  children,
}: PageSectionProps) => (
  <Paper component='section' variant='outlined' sx={{ p: 2 }}>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
      }}
    >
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
      {action}
    </Box>
    {text && (
      <Typography variant='body2' color='secondary'>
        {text}
      </Typography>
    )}
    {children && (
      <>
        <Divider sx={{ my: 1, pb: 1 }} />
        {children}
      </>
    )}
  </Paper>
)

export default PageSection
