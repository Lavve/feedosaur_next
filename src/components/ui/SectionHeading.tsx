import { Typography } from '@mui/material'
import type { SectionHeadingProps } from '@/types/components'

const SectionHeading = ({
  icon,
  title,
  variant = 'h6',
}: SectionHeadingProps) => (
  <Typography
    component='h2'
    variant={variant}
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
)

export default SectionHeading
