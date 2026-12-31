import { useLocale, useTranslations } from 'next-intl'
import { FILTER_WORDS_SHOWN } from '@/constants/filters'
import type { Filter } from '@/types/filters'

export const useFilterText = (filter: Filter) => {
  const t = useTranslations('filters')
  const locale = useLocale()
  const orList = new Intl.ListFormat(locale, { type: 'disjunction' })

  const getWords = (values: string[]) => {
    const shown =
      values.length > FILTER_WORDS_SHOWN
        ? values.slice(0, FILTER_WORDS_SHOWN - 1)
        : values
    const words = shown.map(word => t('word', { word }))
    return orList.format(
      shown.length < values.length
        ? [...words, t('otherWords', { count: values.length - shown.length })]
        : words
    )
  }
  const conditions = filter.conditions.map(({ field, op, values }) =>
    t('condition', {
      field: t(`fields.${field}`),
      operator: t(`operators.${op}`),
      words: getWords(values),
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
