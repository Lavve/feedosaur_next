import { useTranslations } from 'next-intl'
import { memo } from 'react'
import FilterIcon from '@/components/filters/FilterIcon'
import SelectRow from '@/components/ui/SelectRow'
import { useFilterText } from '@/hooks/filters/useFilterText'
import type { FilterSelectRowProps } from '@/types/components'

const FilterSelectRow = ({
  filter,
  isChosen,
  onToggle,
}: FilterSelectRowProps) => {
  const t = useTranslations('filters')
  const { summary, action, place } = useFilterText(filter)

  return (
    <SelectRow
      id={filter.id}
      title={summary}
      text={t(filter.isEnabled ? 'details' : 'detailsOff', {
        action,
        feed: place,
        count: filter.matchCount,
      })}
      icon={<FilterIcon action={filter.action} />}
      isChosen={isChosen}
      isDimmed={!filter.isEnabled}
      onToggle={onToggle}
    />
  )
}

export default memo(FilterSelectRow)
