import { getTranslations } from 'next-intl/server'
import { getFailureText } from '@/i18n/getFailureText'
import { withUser } from '@/lib/api/withUser'
import { getSubscribedFeed } from '@/lib/db/subscriptions'
import { startFetchNow } from '@/lib/feeds/fetchPause'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type { RefetchResult } from '@/types/feeds'

const answer = (result: RefetchResult) => Response.json(result)

/** Not a Server Action, since no other page can be opened during one. */
export const POST = withUser<{ id: string }>(async (_request, user, params) => {
  const id = Number(params.id)
  const feed = Number.isSafeInteger(id) ? getSubscribedFeed(user.id, id) : null
  if (!feed) {
    return answer({
      error: (await getTranslations('feeds.errors'))('notFound'),
    })
  }
  if (!startFetchNow(feed.id)) {
    return answer({ isTooSoon: true })
  }
  try {
    return answer(await refreshFeed(feed))
  } catch (error) {
    return answer({ error: await getFailureText(error, user) })
  }
})
