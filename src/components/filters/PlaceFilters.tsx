'use client'

import { ExpandLess, ExpandMore, FilterAltOutlined } from '@mui/icons-material'
import { Button, List } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import PlaceFilterRow from '@/components/filters/PlaceFilterRow'
import SettingGroup from '@/components/settings/SettingGroup'
import { PLACE_FILTERS_SHOWN } from '@/constants/filters'
import { ROUTES } from '@/constants/routes'
import type { PlaceFiltersProps } from '@/types/components'

const PlaceFilters = ({ from, id, filters }: PlaceFiltersProps) => {
  const t = useTranslations('filters')
  const [showsAll, setShowsAll] = useState(false)
  const shown = showsAll ? filters : filters.slice(0, PLACE_FILTERS_SHOWN)

  return (
    <SettingGroup
      icon={<FilterAltOutlined />}
      title={t('title')}
      text={t(filters.length > 0 ? `placeHelp.${from}` : 'createHelp')}
      action={
        <Button variant='outlined' href={`${ROUTES.newFilter}?${from}=${id}`}>
          {t('createFrom')}
        </Button>
      }
    >
      {filters.length > 0 && (
        <div>
          <List disablePadding sx={{ mx: -1 }}>
            {shown.map(filter => (
              <PlaceFilterRow
                key={filter.id}
                filter={filter}
                from={from}
                fromId={id}
              />
            ))}
          </List>
          {filters.length > PLACE_FILTERS_SHOWN && (
            <Button
              aria-expanded={showsAll}
              startIcon={showsAll ? <ExpandLess /> : <ExpandMore />}
              onClick={() => setShowsAll(!showsAll)}
              sx={{ mt: 1, ml: -1 }}
            >
              {showsAll
                ? t('showFewer')
                : t('showAll', { count: filters.length })}
            </Button>
          )}
        </div>
      )}
    </SettingGroup>
  )
}

export default PlaceFilters
