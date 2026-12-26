import { setTimeout as sleep } from 'node:timers/promises'
import {
  WORKER_CONCURRENCY,
  WORKER_HEARTBEAT_MS,
  WORKER_POLL_MS,
} from '@/constants/feeds'
import { setAppSetting, WORKER_HEARTBEAT_KEY } from '@/lib/db/appSettings'
import { getDueFeeds } from '@/lib/db/feeds'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type { FeedToFetch } from '@/types/feeds'
import { hideCredentials } from '@/utils/urls'

const BATCH_SIZE = 1000

const refreshAndLog = async (feed: FeedToFetch) => {
  const url = hideCredentials(feed.url)
  try {
    const { newArticles, changedArticles } = await refreshFeed(feed)
    if (newArticles > 0 || changedArticles > 0) {
      console.log(`${url}: ${newArticles} new, ${changedArticles} changed`)
    }
  } catch (error) {
    // One feed must never stop the others. The reason is saved with the feed.
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`${url}: ${reason}`)
  }
}

export const runDueFeeds = async (signal: AbortSignal) => {
  const queue = getDueFeeds(BATCH_SIZE)
  const work = async () => {
    for (
      let feed = queue.shift();
      feed && !signal.aborted;
      feed = queue.shift()
    ) {
      await refreshAndLog(feed)
    }
  }
  await Promise.all(Array.from({ length: WORKER_CONCURRENCY }, work))
}

export const runForever = async (signal: AbortSignal) => {
  console.log('The worker is running')
  let lastHeartbeat = 0
  while (!signal.aborted) {
    try {
      if (Date.now() - lastHeartbeat >= WORKER_HEARTBEAT_MS) {
        lastHeartbeat = Date.now()
        setAppSetting(WORKER_HEARTBEAT_KEY, lastHeartbeat)
      }
      await runDueFeeds(signal)
    } catch (error) {
      console.error('The feeds could not be updated, trying again soon', error)
    }
    await sleep(WORKER_POLL_MS, undefined, { signal }).catch(() => undefined)
  }
  console.log('The worker has stopped')
}
