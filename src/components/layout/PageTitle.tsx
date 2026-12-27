'use client'

import { Box, Typography } from '@mui/material'
import PageMenu from '@/components/layout/PageMenu'
import { useSideNav } from '@/providers/SideNavProvider'
import type { PageTitleProps } from '@/types/components'

const PageTitle = ({ title, hasMenu }: PageTitleProps) => {
  const nav = useSideNav()
  const showsMenu = hasMenu && nav !== null

  return (
    <>
      {showsMenu && (
        <Box sx={{ display: { md: 'none' } }}>
          <PageMenu title={title} nav={nav} />
        </Box>
      )}
      <Typography
        component='h1'
        variant='h5'
        sx={{
          overflow: 'hidden',
          display: {
            xs: showsMenu ? 'none' : '-webkit-box',
            md: '-webkit-box',
          },
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: 2,
        }}
      >
        {title}
      </Typography>
    </>
  )
}

export default PageTitle
