'use client'

import { Menu, MenuOpen } from '@mui/icons-material'
import {
  Box,
  IconButton,
  List,
  ListSubheader,
  Tooltip,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import SideNavItem from '@/components/layout/SideNavItem'
import { NARROW_NAV_COOKIES } from '@/constants/sideNav'
import { useNarrowNav } from '@/hooks/useNarrowNav'
import type { SideNavProps } from '@/types/components'

const SideNav = ({
  id,
  title,
  groups,
  current,
  startsNarrow,
  isOnPhones = false,
  footer,
}: SideNavProps) => {
  const t = useTranslations('nav')
  const { isNarrow, toggle } = useNarrowNav(
    NARROW_NAV_COOKIES[id],
    startsNarrow
  )
  const toggleText = t(isNarrow ? 'widenMenu' : 'narrowMenu')
  const currentHref = groups
    .flatMap(({ items }) => items)
    .findLast(({ href }) => current.startsWith(href))?.href

  return (
    <Box
      component='nav'
      aria-label={title}
      sx={{
        display: { xs: isOnPhones ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        width: { md: isNarrow ? 65 : 350 },
        transition: theme => theme.transitions.create('width'),
        flexShrink: 0,
        position: { md: 'sticky' },
        top: 0,
        height: { md: '100dvh' },
        minHeight: { xs: '100%', md: 0 },
        overflowX: 'hidden',
        overflowY: { md: 'auto' },
        borderRight: { md: 1 },
        borderColor: { md: 'divider' },
        p: { xs: 2, md: 1 },
        pt: { md: 2 },
      }}
    >
      <Box
        sx={{ display: 'flex', alignItems: 'center', minHeight: 48, mb: 0.5 }}
      >
        <Typography
          component='h1'
          variant='h5'
          sx={{ px: 1, flex: 1, display: { md: isNarrow ? 'none' : 'block' } }}
        >
          {title}
        </Typography>
        <Tooltip title={toggleText} placement='right'>
          <IconButton
            onClick={toggle}
            aria-expanded={!isNarrow}
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              width: 48,
              height: 48,
            }}
          >
            {isNarrow ? <Menu /> : <MenuOpen />}
          </IconButton>
        </Tooltip>
      </Box>
      {groups.map(({ title: groupTitle, items }) => (
        <List
          key={groupTitle}
          disablePadding
          sx={
            groupTitle && isNarrow
              ? {
                  borderTop: { md: 1 },
                  borderColor: { md: 'divider' },
                  mt: { md: 1 },
                  pt: { md: 1 },
                }
              : undefined
          }
          subheader={
            groupTitle && (
              <ListSubheader
                disableSticky
                sx={{
                  px: 1,
                  mt: 1,
                  color: 'primary.main',
                  bgcolor: 'inherit',
                  display: { md: isNarrow ? 'none' : 'block' },
                }}
              >
                {groupTitle}
              </ListSubheader>
            )
          }
        >
          {items.map(item => (
            <SideNavItem
              key={item.href}
              item={item}
              isCurrent={item.href === currentHref}
              isNarrow={isNarrow}
            />
          ))}
        </List>
      ))}
      {!isNarrow && footer}
    </Box>
  )
}

export default SideNav
