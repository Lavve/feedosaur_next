import { Box, Divider, Paper, Typography } from '@mui/material'
import SectionHeading from '@/components/ui/SectionHeading'
import type { PageSectionProps } from '@/types/components'

const PageSection = ({
  icon,
  iconColor,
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
      <SectionHeading icon={icon} iconColor={iconColor} title={title} />
      {action}
    </Box>
    {text && (
      <Typography variant='body2' color='secondary' sx={{ mt: action ? 1 : 0 }}>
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
