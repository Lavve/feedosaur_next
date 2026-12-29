import { APP_NAME } from '@/constants/app'
import { getFeedsToExport } from '@/lib/db/subscriptions'
import { createOpml } from '@/lib/feeds/createOpml'
import { hideCredentials } from '@/utils/urls'

/** The addresses of private feeds can hold passwords. */
export const createOpmlResponse = (
  userId: number,
  { hasPasswords }: { hasPasswords: boolean }
) => {
  const now = Date.now()
  const day = new Date(now).toISOString().slice(0, 10)
  const feeds = getFeedsToExport(userId).map(feed =>
    hasPasswords ? feed : { ...feed, feedUrl: hideCredentials(feed.feedUrl) }
  )
  return new Response(createOpml(feeds, now), {
    headers: {
      'content-type': 'text/x-opml; charset=utf-8',
      'content-disposition': `attachment; filename="${APP_NAME.toLowerCase()}-${day}.opml"`,
      'cache-control': 'no-store',
    },
  })
}
