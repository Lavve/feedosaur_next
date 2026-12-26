import { setImmediate as pause } from 'node:timers/promises'
import {
  getEnabledPluginsWithData,
  getPendingArticles,
  getPluginRunRequest,
  removeUnknownPluginData,
  savePluginData,
} from '@/lib/db/plugins'
import type { JsonValue, Plugin, PluginArticle } from '@/types/plugins'

const BATCH_SIZE = 200

/** What the last complete run was for: the plugins, and the latest request. */
let finished: string | null = null

/** A broken plugin must not stop the worker, nor the other plugins. */
const createSafely = (
  { id, articleData }: Plugin,
  article: PluginArticle,
  reportOnce: (error: unknown) => void
): JsonValue => {
  try {
    return articleData?.create(article) ?? null
  } catch (error) {
    reportOnce(`Plugin ${id} failed for "${article.title}": ${error}`)
    return null
  }
}

const runPlugin = async (plugin: Plugin, signal: AbortSignal) => {
  let hasReported = false
  const reportOnce = (error: unknown) => {
    if (!hasReported) {
      hasReported = true
      console.error(error)
    }
  }
  let beforeId = Number.MAX_SAFE_INTEGER
  while (!signal.aborted) {
    const articles = getPendingArticles(plugin, beforeId, BATCH_SIZE)
    if (articles.length === 0) {
      return
    }
    savePluginData(
      plugin,
      articles.map(article => ({
        articleId: article.id,
        value: createSafely(plugin, article, reportOnce),
      }))
    )
    beforeId = articles[articles.length - 1].id
    // Lets a signal to stop through
    await pause()
  }
}

/**
 * Lets the plugins look at new and changed articles, and at all of them when a
 * plugin has been turned on. Reads every article, so only when it is needed.
 */
export const runPlugins = async (signal: AbortSignal) => {
  const plugins = getEnabledPluginsWithData()
  const wanted = [...plugins.map(({ id }) => id), getPluginRunRequest()].join()
  if (finished === wanted) {
    return
  }
  if (finished === null) {
    removeUnknownPluginData()
  }
  // Everything is looked at again if this is interrupted
  finished = null
  for (const plugin of plugins) {
    await runPlugin(plugin, signal)
  }
  if (!signal.aborted) {
    finished = wanted
  }
}
