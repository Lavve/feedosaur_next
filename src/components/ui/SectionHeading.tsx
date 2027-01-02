import { Typography } from '@mui/material'
import type { SectionHeadingProps } from '@/types/components'

const SectionHeading = ({
  icon,
  iconColor = 'primary',
  title,
}: SectionHeadingProps) => (
  <Typography
    component='h2'
    variant='subtitle1'
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      fontWeight: 600,
      '& svg': { fontSize: 20, color: `${iconColor}.main` },
    }}
  >
    {icon}
    {title}
  </Typography>
)

export default SectionHeading
