import {
  MAX_ITEMS_IN_DATA,
  MESSAGE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import { FORMATS } from '@/lib/notifications/formats'
import { listItems } from '@/lib/notifications/listItems'
import type { Describe, FilterDetails } from '@/types/notifications'
import { truncate } from '@/utils/text'

export const describeFilter: Describe<FilterDetails> = (
  { filterName, articles },
  { kind, locale }
) => {
  const { clean, link } = FORMATS[kind]
  const [newest] = articles
  const toLine = ({ title, url }: (typeof articles)[number]) => {
    const text = clean(truncate(title, MESSAGE_TITLE_MAX_LENGTH))
    return url ? link(text, url) : `• ${text}`
  }
  return {
    itemCount: articles.length,
    getValues: shownCount => ({
      filter: clean(filterName),
      count: String(articles.length),
      articles: listItems(articles, shownCount, locale, toLine),
      title: clean(newest.title),
      feed: clean(newest.feed),
      url: newest.url ?? '',
    }),
    link: articles.length === 1 ? newest.url : null,
    data: {
      filter: filterName,
      count: articles.length,
      articles: articles
        .slice(0, MAX_ITEMS_IN_DATA)
        .map(({ date, ...article }) => ({
          ...article,
          date: new Date(date).toISOString(),
        })),
    },
  }
}
