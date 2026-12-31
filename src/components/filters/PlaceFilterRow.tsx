import { ChevronRight } from '@mui/icons-material'
import { ListItem, ListItemButton, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { ROUTES } from '@/constants/routes'
import { useFilterText } from '@/hooks/filters/useFilterText'
import type { PlaceFilterRowProps } from '@/types/components'

const PlaceFilterRow = ({ filter, from, fromId }: PlaceFilterRowProps) => {
  const t = useTranslations('filters')
  const { summary, action, place } = useFilterText(filter)

  const getPlace = () => {
    if (filter.subscriptionId !== null) {
      return t('onlyThisFeed')
    }
    if (filter.categoryId === null) {
      return place
    }
    return from === 'category'
      ? t('onlyThisCategory')
      : t('inCategory', { name: place })
  }

  return (
    <ListItem disablePadding>
      <ListItemButton
        href={`${ROUTES.editFilter(filter.id)}?${from}=${fromId}`}
        sx={{ px: 1, borderRadius: 1, opacity: filter.isEnabled ? 1 : 0.6 }}
      >
        <ListItemText
          primary={summary}
          secondary={t(filter.isEnabled ? 'placeDetails' : 'placeDetailsOff', {
            action,
            feed: getPlace(),
          })}
          sx={{ overflowWrap: 'anywhere' }}
        />
        <ChevronRight color='action' />
      </ListItemButton>
    </ListItem>
  )
}

export default memo(PlaceFilterRow)
