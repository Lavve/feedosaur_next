import { describeArticles } from '@/lib/notifications/describeArticles'
import { FORMATS } from '@/lib/notifications/formats'
import type { Describe, FilterDetails } from '@/types/notifications'

export const describeFilter: Describe<FilterDetails> = (details, receiver) => {
  const { filterName } = details
  const { getValues, data, ...rest } = describeArticles(details, receiver)
  return {
    ...rest,
    getValues: shownCount => ({
      filter: FORMATS[receiver.kind].clean(filterName),
      ...getValues(shownCount),
    }),
    data: { filter: filterName, ...data },
  }
}
