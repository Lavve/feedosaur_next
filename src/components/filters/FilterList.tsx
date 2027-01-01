'use client'

import { Button, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import FilterRow from '@/components/filters/FilterRow'
import FilterSelectRow from '@/components/filters/FilterSelectRow'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormActions from '@/components/ui/FormActions'
import SelectionBar from '@/components/ui/SelectionBar'
import { useFilterSelection } from '@/hooks/filters/useFilterSelection'
import type { FilterListProps } from '@/types/components'

const FilterList = ({ filters }: FilterListProps) => {
  const t = useTranslations('filters')
  const {
    isSelecting,
    chosen,
    toggle,
    toggleAll,
    start,
    stop,
    isAsking,
    askedCount,
    isPending,
    canTurnOn,
    canTurnOff,
    turnOn,
    turnOff,
    remove,
    ask,
    cancel,
  } = useFilterSelection(filters)
  const count = chosen.length

  return (
    <>
      <SelectionBar
        isSelecting={isSelecting}
        count={count}
        total={filters.length}
        onToggleAll={toggleAll}
        onStart={start}
        onStop={stop}
      />
      {filters.length === 0 && (
        <Typography color='secondary'>{t('empty')}</Typography>
      )}
      <List disablePadding>
        {filters.map(filter =>
          isSelecting ? (
            <FilterSelectRow
              key={filter.id}
              filter={filter}
              isChosen={chosen.includes(filter.id)}
              onToggle={toggle}
            />
          ) : (
            <FilterRow key={filter.id} filter={filter} />
          )
        )}
      </List>
      {isSelecting && (
        <FormActions
          start={
            <Button
              color='error'
              variant='outlined'
              disabled={count === 0 || isPending}
              onClick={ask}
            >
              {t('deleteChosen')}
            </Button>
          }
        >
          <Button
            variant='outlined'
            disabled={!canTurnOff || isPending}
            onClick={turnOff}
          >
            {t('turnOff')}
          </Button>
          <Button
            variant='outlined'
            disabled={!canTurnOn || isPending}
            onClick={turnOn}
          >
            {t('turnOn')}
          </Button>
        </FormActions>
      )}
      <ConfirmDialog
        isOpen={isAsking}
        title={t('deleteChosenTitle', { count: askedCount })}
        text={t('deleteChosenText', { count: askedCount })}
        confirmLabel={t('deleteChosen')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={remove}
      />
    </>
  )
}

export default FilterList
