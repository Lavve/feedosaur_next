import { Box, Chip } from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { CategoryChipsProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const CategoryChips = ({ filters, query }: CategoryChipsProps) => {
  const all = {
    value: null,
    name: 'All',
    unreadCount: filters.reduce((sum, { unreadCount }) => sum + unreadCount, 0),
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
      {[all, ...filters].map(({ value, name, unreadCount }) => {
        const isCurrent = value === query.category
        return (
          <Chip
            key={value}
            component={NextLink}
            href={ROUTES.home + toQueryString({ ...query, category: value })}
            clickable
            label={unreadCount > 0 ? `${name} ${unreadCount}` : name}
            color={isCurrent ? 'primary' : 'default'}
            aria-current={isCurrent ? 'page' : undefined}
            sx={{ height: 40, borderRadius: 2.5, flexShrink: 0 }}
          />
        )
      })}
    </Box>
  )
}

export default CategoryChips
