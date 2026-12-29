import { APP_NAME } from '@/constants/app'
import { getFeedsToExport } from '@/lib/db/subscriptions'
import { createOpml } from '@/lib/feeds/createOpml'

export const createOpmlResponse = (userId: number) => {
  const now = Date.now()
  const day = new Date(now).toISOString().slice(0, 10)
  return new Response(createOpml(getFeedsToExport(userId), now), {
    headers: {
      'content-type': 'text/x-opml; charset=utf-8',
      'content-disposition': `attachment; filename="${APP_NAME.toLowerCase()}-${day}.opml"`,
      'cache-control': 'no-store',
    },
  })
}
