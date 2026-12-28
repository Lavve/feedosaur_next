import { ROUTES } from '@/constants/routes'
import { formatSentSize } from '@/lib/notifications/texts'
import type { CleanupDetails, Describe } from '@/types/notifications'

export const describeCleanup: Describe<CleanupDetails> = (
  { articles, backups, databaseBytes, freeBytes },
  { locale }
) => {
  const format = new Intl.NumberFormat(locale)
  return {
    itemCount: 1,
    getValues: () => ({
      removedarticles: format.format(articles),
      removedbackups: format.format(backups),
      databasesize: formatSentSize(locale, databaseBytes),
      freespace: formatSentSize(locale, freeBytes),
    }),
    link: ROUTES.cleanup,
    data: {
      removedArticles: articles,
      removedBackups: backups,
      databaseBytes,
      freeBytes,
    },
  }
}
