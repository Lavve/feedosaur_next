import { setImmediate as pause } from 'node:timers/promises'
import {
  getEnabledPluginsWithData,
  getPendingArticles,
  getPluginRunRequest,
  removeUnknownPluginData,
  savePluginData,
} from '@/lib/db/plugins'
import { ALL_PLUGINS } from '@/lib/plugins/findPlugin'
import type { JsonValue, PluginArticle, PluginInfo } from '@/types/plugins'
import { toInstalledId } from '@/utils/installedPluginKey'
import { createInstalledRunner } from '@/worker/installedPlugins'

const BATCH_SIZE = 200

type Run = (
  article: PluginArticle
) =>
  | { value: JsonValue }
  | 'stopped'
  | Promise<{ value: JsonValue } | 'stopped'>

/** What the last complete run was for: the plugins, and the latest request. */
let finished: string | null = null

/** A broken plugin must not stop the worker, nor the other plugins. */
const createRunner = (plugin: PluginInfo): Run => {
  const installedId = toInstalledId(plugin.id)
  if (installedId !== null) {
    return createInstalledRunner(plugin, installedId)
  }
  const articleData = ALL_PLUGINS.find(
    ({ id }) => id === plugin.id
  )?.articleData
  let hasReported = false
  return article => {
    try {
      return { value: articleData?.create(article) ?? null }
    } catch (error) {
      if (!hasReported) {
        hasReported = true
        console.error(
          `Plugin ${plugin.id} failed for "${article.title}"`,
          error
        )
      }
      return { value: null }
    }
  }
}

const runPlugin = async (plugin: PluginInfo, signal: AbortSignal) => {
  const run = createRunner(plugin)
  let beforeId = Number.MAX_SAFE_INTEGER
  while (!signal.aborted) {
    const articles = getPendingArticles(plugin, beforeId, BATCH_SIZE)
    if (articles.length === 0) {
      return
    }
    const results: { articleId: number; value: JsonValue }[] = []
    for (const article of articles) {
      const result = await run(article)
      if (result === 'stopped' || signal.aborted) {
        return
      }
      results.push({ articleId: article.id, value: result.value })
    }
    savePluginData(plugin, results)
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
  const wanted = [
    ...plugins.map(({ id, dataVersion }) => `${id}@${dataVersion}`),
    getPluginRunRequest(),
  ].join()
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
