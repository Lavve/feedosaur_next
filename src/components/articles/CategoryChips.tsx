'use client'

import { Box, Chip } from '@mui/material'
import { useTranslations } from 'next-intl'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { useCounts } from '@/providers/CountsProvider'
import type { CategoryChipsProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'
import { getUnreadTotal } from '@/utils/counts'

const CategoryChips = ({ query }: CategoryChipsProps) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const { counts } = useCounts()
  const all = {
    value: null,
    name: t('all'),
    unreadCount: getUnreadTotal(counts),
  }
  return (
    <Box
      component='nav'
      aria-label={t('categories')}
      sx={{
        display: 'flex',
        gap: 1,
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      {[all, ...counts.categories].map(item => {
        const { value, unreadCount } = item
        const name = item.name ?? tCommon('noCategory')
        const isCurrent = value === query.category
        return (
          <Chip
            key={value}
            component={NextLink}
            href={ROUTES.home + toQueryString({ ...query, category: value })}
            clickable
            size='small'
            label={
              unreadCount > 0
                ? t('categoryWithCount', { name, count: unreadCount })
                : name
            }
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
