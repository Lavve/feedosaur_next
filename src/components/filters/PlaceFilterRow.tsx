import { ListItem, ListItemButton, ListItemText, Switch } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import FilterIcon from '@/components/filters/FilterIcon'
import { ROUTES } from '@/constants/routes'
import { useFilterText } from '@/hooks/filters/useFilterText'
import { useFilterToggle } from '@/hooks/filters/useFilterToggle'
import type { PlaceFilterRowProps } from '@/types/components'

const PlaceFilterRow = ({ filter, from, fromId }: PlaceFilterRowProps) => {
  const t = useTranslations('filters')
  const { isEnabled, toggle } = useFilterToggle(filter)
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
    <ListItem disablePadding sx={{ gap: 0.5 }}>
      <ListItemButton
        href={`${ROUTES.editFilter(filter.id)}?${from}=${fromId}`}
        sx={{
          gap: 1.5,
          px: 1,
          ml: -1,
          borderRadius: 1,
          opacity: isEnabled ? 1 : 0.6,
        }}
      >
        <FilterIcon action={filter.action} />
        <ListItemText
          primary={summary}
          secondary={t('placeDetails', { action, feed: getPlace() })}
          sx={{ overflowWrap: 'anywhere' }}
        />
      </ListItemButton>
      <Switch
        edge='end'
        checked={isEnabled}
        onChange={toggle}
        slotProps={{ input: { 'aria-label': t('isOn', { filter: summary }) } }}
      />
    </ListItem>
  )
}

export default memo(PlaceFilterRow)
