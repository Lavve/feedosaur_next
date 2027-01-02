import {
  MAX_ITEMS_IN_DATA,
  MESSAGE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import { FORMATS } from '@/lib/notifications/formats'
import { listItems } from '@/lib/notifications/listItems'
import { getSentTexts } from '@/lib/notifications/texts'
import type { ArticleDetails, Describe } from '@/types/notifications'
import { truncate } from '@/utils/text'

export const describeArticles: Describe<
  Pick<ArticleDetails, 'articles'> & Partial<Pick<ArticleDetails, 'summary'>>
> = ({ articles, summary }, { kind, locale }) => {
  const { clean, link } = FORMATS[kind]
  const [newest] = articles
  const toLine = ({ title, url }: (typeof articles)[number]) => {
    const text = clean(truncate(title, MESSAGE_TITLE_MAX_LENGTH))
    return url ? link(text, url) : `• ${text}`
  }
  return {
    itemCount: articles.length,
    getValues: shownCount => {
      const list = listItems(articles, shownCount, locale, toLine)
      return {
        count: String(articles.length),
        articles: list,
        summary: summary ? clean(summary) : list,
        title: clean(newest.title),
        feed: clean(newest.feed),
        category: clean(newest.category ?? getSentTexts(locale).noCategory),
        url: newest.url ?? '',
      }
    },
    link: articles.length === 1 ? newest.url : null,
    data: {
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
