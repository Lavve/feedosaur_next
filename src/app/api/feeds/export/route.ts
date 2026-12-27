import { APP_NAME } from '@/constants/app'
import { withUser } from '@/lib/api/withUser'
import { getFeedsToExport } from '@/lib/db/subscriptions'
import { createOpml } from '@/lib/feeds/createOpml'

export const GET = withUser((_request, user) => {
  const now = Date.now()
  const day = new Date(now).toISOString().slice(0, 10)
  return new Response(createOpml(getFeedsToExport(user.id), now), {
    headers: {
      'content-type': 'text/x-opml; charset=utf-8',
      'content-disposition': `attachment; filename="${APP_NAME.toLowerCase()}-${day}.opml"`,
      'cache-control': 'no-store',
    },
  })
})
