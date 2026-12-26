'use client'

import { Box, Chip } from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { useCounts } from '@/providers/CountsProvider'
import type { CategoryChipsProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'
import { getUnreadTotal } from '@/utils/counts'

const CategoryChips = ({ query }: CategoryChipsProps) => {
  const { counts } = useCounts()
  const all = {
    value: null,
    name: 'All',
    unreadCount: getUnreadTotal(counts),
  }
  return (
    <Box
      component='nav'
      aria-label='Categories'
      sx={{
        display: 'flex',
        gap: 1,
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      {[all, ...counts.categories].map(({ value, name, unreadCount }) => {
        const isCurrent = value === query.category
        return (
          <Chip
            key={value}
            component={NextLink}
            href={ROUTES.home + toQueryString({ ...query, category: value })}
            clickable
            size='small'
            label={unreadCount > 0 ? `${name} ${unreadCount}` : name}
            color={isCurrent ? 'primary' : 'default'}
            aria-current={isCurrent ? 'page' : undefined}
            sx={{ flexShrink: 0 }}
          />
        )
      })}
    </Box>
  )
}

export default CategoryChips
