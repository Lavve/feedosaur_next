import type { Locale } from '@/i18n/locales'
import { getSentTexts } from '@/lib/notifications/texts'
import type {
  EventDetails,
  MessageContext,
  NotificationEvent,
} from '@/types/notifications'

const SAMPLE_SITE = 'https://example.com'
const SAMPLE_UNREAD = 12
const SAMPLE_VERSION = '2027.1.1'
const SAMPLE_DATABASE_BYTES = 84 * 1000 ** 2
const SAMPLE_FREE_BYTES = 42 * 1000 ** 3
const SAMPLE_LOW_BYTES = 650 * 1000 ** 2

export const createSampleContext = (appUrl: string): MessageContext => ({
  unread: SAMPLE_UNREAD,
  appUrl,
  time: Date.now(),
})

export const createSample = (
  event: NotificationEvent,
  locale: Locale
): EventDetails => {
  const {
    filter,
    feed,
    category,
    otherFeed,
    articles,
    summary,
    changes,
    plugin,
  } = getSentTexts(locale).sample
  const sampleArticles = Object.values(articles).map((title, index) => ({
    title,
    url: `${SAMPLE_SITE}/${index + 1}`,
    feed,
    category,
    date: Date.now(),
  }))
  switch (event) {
    case 'article':
      return { event, articles: sampleArticles, summary }
    case 'filter':
      return { event, filterName: filter, articles: sampleArticles }
    case 'feed':
      return {
        event,
        feeds: [
          { title: feed, url: `${SAMPLE_SITE}/feed`, errorCode: 'http_404' },
          { title: otherFeed, url: `${SAMPLE_SITE}/rss`, errorCode: 'timeout' },
        ],
      }
    case 'update':
      return {
        event,
        version: SAMPLE_VERSION,
        changes: Object.values(changes),
      }
    case 'signin':
      return { event, device: 'Firefox, Android' }
    case 'plugin':
      return { event, plugins: [{ name: plugin, version: '1.2.0' }] }
    case 'member':
      return { event, name: 'Rex' }
    case 'cleanup':
      return {
        event,
        articles: 128,
        backups: 1,
        databaseBytes: SAMPLE_DATABASE_BYTES,
        freeBytes: SAMPLE_FREE_BYTES,
      }
    case 'problem':
      return { event, problem: { code: 'disk', freeBytes: SAMPLE_LOW_BYTES } }
  }
}
