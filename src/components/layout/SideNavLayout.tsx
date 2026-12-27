import { Box } from '@mui/material'
import type { SideNavLayoutProps } from '@/types/components'

const SideNavLayout = ({ nav, children }: SideNavLayoutProps) => (
  <Box sx={{ display: { md: 'flex' }, height: { xs: '100%', md: 'auto' } }}>
    {nav}
    <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
  </Box>
)

export default SideNavLayout
