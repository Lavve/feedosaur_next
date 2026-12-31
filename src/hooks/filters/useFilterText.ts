import { useLocale, useTranslations } from 'next-intl'
import type { Filter } from '@/types/filters'

export const useFilterText = (filter: Filter) => {
  const t = useTranslations('filters')
  const locale = useLocale()
  const conditions = filter.conditions.map(({ field, op, value }) =>
    t('condition', {
      field: t(`fields.${field}`),
      operator: t(`operators.${op}`),
      value,
    })
  )

  return {
    summary: new Intl.ListFormat(locale, {
      type: filter.match === 'all' ? 'conjunction' : 'disjunction',
    }).format(conditions),
    action: [
      filter.action !== 'none' && t(`actions.${filter.action}`),
      filter.notifies && t('notifies'),
    ]
      .filter(text => text !== false)
      .join(' · '),
    place: filter.placeName ?? t('allFeeds'),
  }
}
