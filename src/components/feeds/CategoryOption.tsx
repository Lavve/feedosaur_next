import { Box, Typography } from '@mui/material'
import type { CategoryOptionProps } from '@/types/components'

const CategoryOption = ({ icon, name }: CategoryOptionProps) => (
  <Box
    component='span'
    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}
  >
    {icon}
    <Typography component='span' noWrap>
      {name}
    </Typography>
  </Box>
)

export default CategoryOption
