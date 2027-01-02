'use client'

import { Menu, MenuOpen } from '@mui/icons-material'
import { Box, Link, List, ListSubheader, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SideNavItem from '@/components/layout/SideNavItem'
import SignOutItem from '@/components/layout/SignOutItem'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { useNarrowNav } from '@/hooks/useNarrowNav'
import { useSideNav } from '@/providers/SideNavProvider'
import type { SideNavProps } from '@/types/components'

const SideNav = ({ cookie, startsNarrow }: SideNavProps) => {
  const t = useTranslations('nav')
  const nav = useSideNav()
  const { isNarrow, toggle } = useNarrowNav(cookie, startsNarrow)
  const toggleText = t(isNarrow ? 'widenMenu' : 'narrowMenu')

  if (!nav) {
    return null
  }
  const { title, groups, hasSignOut, link, currentHref } = nav

  return (
    <Box
      component='nav'
      aria-label={title}
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        width: isNarrow ? 65 : 350,
        transition: theme => theme.transitions.create('width'),
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: 'calc(100dvh - var(--player-height))',
        overflowX: 'hidden',
        overflowY: 'auto',
        borderRight: 1,
        borderColor: 'divider',
        p: 1,
        pt: 2,
      }}
    >
      <Box
        sx={{ display: 'flex', alignItems: 'center', minHeight: 48, mb: 0.5 }}
      >
        <Typography
          component='h1'
          variant='h5'
          sx={{ px: 1, flex: 1, display: isNarrow ? 'none' : 'block' }}
        >
          {title}
        </Typography>
        <TitledIconButton
          placement='right'
          title={toggleText}
          onClick={toggle}
          aria-expanded={!isNarrow}
          sx={{
            width: 48,
            height: 48,
          }}
        >
          {isNarrow ? <Menu /> : <MenuOpen />}
        </TitledIconButton>
      </Box>
      {groups.map(({ title: groupTitle, items }) => (
        <List
          key={groupTitle}
          disablePadding
          sx={
            groupTitle && isNarrow
              ? {
                  borderTop: 1,
                  borderColor: 'divider',
                  mt: 1,
                  pt: 1,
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
                  display: isNarrow ? 'none' : 'block',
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
      {hasSignOut && (
        <List
          disablePadding
          sx={{ borderTop: 1, borderColor: 'divider', mt: 1, pt: 1 }}
        >
          <SignOutItem isNarrow={isNarrow} />
        </List>
      )}
      {!isNarrow && link && (
        <Link
          href={link.href}
          target='_blank'
          rel='noopener noreferrer'
          underline='hover'
          variant='caption'
          color='secondary'
          sx={{ mt: 'auto', px: 1, py: 2, textAlign: 'center' }}
        >
          {link.label}
        </Link>
      )}
    </Box>
  )
}

export default SideNav
