import { setTimeout as sleep } from 'node:timers/promises'
import { CLEANUP_CHECK_MS } from '@/constants/cleanup'
import {
  WORKER_CONCURRENCY,
  WORKER_HEARTBEAT_MS,
  WORKER_PAUSE_AFTER_ERROR_MS,
  WORKER_POLL_MS,
} from '@/constants/feeds'
import { UPDATE_RETRY_MS } from '@/constants/updates'
import { setAppSetting, WORKER_HEARTBEAT_KEY } from '@/lib/db/appSettings'
import { getDueFeeds } from '@/lib/db/feeds'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type { FeedToFetch } from '@/types/feeds'
import { hideCredentials } from '@/utils/urls'
import { checkForAppUpdateIfDue } from '@/worker/appUpdates'
import { cleanUpIfDue } from '@/worker/cleanUp'
import { checkFreeDiskSpace } from '@/worker/diskSpace'
import { findSuggestionsIfDue } from '@/worker/feedSuggestions'
import { refreshIcons } from '@/worker/icons'
import { checkForUpdates } from '@/worker/installedPlugins'
import { createNotifications, sendNotifications } from '@/worker/notifications'
import { runPlugins } from '@/worker/plugins'
import { runPluginTasks } from '@/worker/pluginTasks'
import { updateSearchIndex } from '@/worker/searchIndex'
import { measureStorageIfDue } from '@/worker/storage'
import { createSummaries } from '@/worker/summaries'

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
  let nextCleanupCheck = 0
  let nextUpdateCheck = 0
  let icons: Promise<void> | null = null
  let plugins: Promise<void> | null = null
  let tasks: Promise<void> | null = null
  let notifications: Promise<void> | null = null
  let suggestions: Promise<void> | null = null
  let summaries: Promise<void> | null = null
  while (!signal.aborted) {
    let pause = WORKER_POLL_MS
    try {
      if (Date.now() - lastHeartbeat >= WORKER_HEARTBEAT_MS) {
        lastHeartbeat = Date.now()
        setAppSetting(WORKER_HEARTBEAT_KEY, lastHeartbeat)
      }
      await runDueFeeds(signal)
      createNotifications()
      summaries ??= createSummaries(signal)
        .catch(error => console.error('A summary could not be made', error))
        .finally(() => {
          summaries = null
        })
      notifications ??= sendNotifications(signal)
        .catch(error => console.error('Notifications were not sent', error))
        .finally(() => {
          notifications = null
        })
      await updateSearchIndex(signal)
      plugins ??= runPlugins(signal)
        .catch(error => console.error('The plugins could not be run', error))
        .finally(() => {
          plugins = null
        })
      tasks ??= runPluginTasks(signal)
        .catch(error => console.error('A task of a plugin failed', error))
        .finally(() => {
          tasks = null
        })
      icons ??= refreshIcons(signal)
        .catch(error => console.error('The icons could not be fetched', error))
        .finally(() => {
          icons = null
        })
      suggestions ??= findSuggestionsIfDue(signal)
        .catch(error => console.error('No feeds could be suggested', error))
        .finally(() => {
          suggestions = null
        })
      if (Date.now() >= nextUpdateCheck) {
        nextUpdateCheck = Date.now() + UPDATE_RETRY_MS
        await checkForAppUpdateIfDue()
      }
      if (Date.now() >= nextCleanupCheck) {
        // Set first, so that an error does not repeat every few seconds
        nextCleanupCheck = Date.now() + CLEANUP_CHECK_MS
        await cleanUpIfDue(signal)
        await checkForUpdates(signal)
        measureStorageIfDue()
        checkFreeDiskSpace()
      }
    } catch (error) {
      console.error('Something went wrong, trying again soon', error)
      pause = WORKER_PAUSE_AFTER_ERROR_MS
    }
    await sleep(pause, undefined, { signal }).catch(() => undefined)
  }
  await Promise.all([
    icons,
    plugins,
    tasks,
    notifications,
    suggestions,
    summaries,
  ])
  console.log('The worker has stopped')
}
