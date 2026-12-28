'use client'

import { ListItem, ListItemButton, ListItemText, Switch } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import { useFilterToggle } from '@/hooks/filters/useFilterToggle'
import type { FilterRowProps } from '@/types/components'

const FilterRow = ({ filter }: FilterRowProps) => {
  const t = useTranslations('filters')
  const locale = useLocale()
  const { isEnabled, toggle } = useFilterToggle(filter)
  const conditions = filter.conditions.map(({ field, op, value }) =>
    t('condition', {
      field: t(`fields.${field}`),
      operator: t(`operators.${op}`),
      value,
    })
  )
  const summary = new Intl.ListFormat(locale, {
    type: filter.match === 'all' ? 'conjunction' : 'disjunction',
  }).format(conditions)
  const actions = [
    filter.action !== 'none' && t(`actions.${filter.action}`),
    filter.notifies && t('notifies'),
  ].filter(text => text !== false)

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
            action: actions.join(' · '),
            feed: filter.placeName ?? t('allFeeds'),
            count: filter.matchCount,
          })}
          sx={{ pr: 2, overflowWrap: 'anywhere' }}
        />
      </ListItemButton>
    </ListItem>
  )
}

export default FilterRow
