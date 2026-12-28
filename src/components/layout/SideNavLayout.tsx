import { Box } from '@mui/material'
import { cookies } from 'next/headers'
import SideNav from '@/components/layout/SideNav'
import { NARROW_NAV_COOKIES } from '@/constants/sideNav'
import SideNavProvider from '@/providers/SideNavProvider'
import type { SideNavLayoutProps } from '@/types/components'

const SideNavLayout = async ({
  id,
  children,
  ...content
}: SideNavLayoutProps) => {
  const cookie = NARROW_NAV_COOKIES[id]

  return (
    <SideNavProvider {...content}>
      <Box sx={{ display: { md: 'flex' } }}>
        <SideNav cookie={cookie} startsNarrow={(await cookies()).has(cookie)} />
        <Box data-page sx={{ flex: 1, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </SideNavProvider>
  )
}

export default SideNavLayout
