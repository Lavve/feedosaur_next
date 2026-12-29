import { Typography } from '@mui/material'
import type { PageTitleProps } from '@/types/components'

const PageTitle = ({ title }: PageTitleProps) => (
  <Typography
    component='h1'
    variant='h5'
    sx={{
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitBoxOrient: 'vertical',
      WebkitLineClamp: 2,
    }}
  >
    {title}
  </Typography>
)

export default PageTitle
