'use client'

import { ListItem, ListItemButton, ListItemText, Switch } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import { useFilterText } from '@/hooks/filters/useFilterText'
import { useFilterToggle } from '@/hooks/filters/useFilterToggle'
import type { FilterRowProps } from '@/types/components'

const FilterRow = ({ filter }: FilterRowProps) => {
  const t = useTranslations('filters')
  const { isEnabled, toggle } = useFilterToggle(filter)
  const { summary, action, place } = useFilterText(filter)

  return (
    <ListItem
      divider
      disablePadding
      secondaryAction={
        <Switch
          edge='end'
          checked={isEnabled}
          onChange={toggle}
          slotProps={{
            input: { 'aria-label': t('isOn', { filter: summary }) },
          }}
        />
      }
    >
      <ListItemButton
        href={ROUTES.editFilter(filter.id)}
        sx={{ px: 1, opacity: isEnabled ? 1 : 0.6 }}
      >
        <ListItemText
          primary={summary}
          secondary={t('details', {
            action,
            feed: place,
            count: filter.matchCount,
          })}
          sx={{ pr: 2, overflowWrap: 'anywhere' }}
        />
      </ListItemButton>
    </ListItem>
  )
}

export default FilterRow
