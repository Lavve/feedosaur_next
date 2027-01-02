import { setImmediate as pause } from 'node:timers/promises'
import { PLUGIN_MAX_FAILURES } from '@/constants/plugins'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import {
  getInstalledCode,
  getInstalledPlugin,
  getPluginsToCheck,
  saveInstalledError,
  saveLatestVersion,
} from '@/lib/db/installedPlugins'
import { getPluginState, savePluginState } from '@/lib/db/plugins'
import {
  notifyAboutPluginUpdates,
  reportProblem,
} from '@/lib/db/serverNotifications'
import { fetchManifest } from '@/lib/plugins/fetchPlugin'
import type { PluginArticle, PluginInfo } from '@/types/plugins'
import { getInstalledKey } from '@/utils/installedPluginKey'
import { openPluginBox, type PluginBox } from '@/worker/pluginBox'

const MAX_ERROR_LENGTH = 300

const toReason = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).slice(
    0,
    MAX_ERROR_LENGTH
  )

const turnOff = (plugin: PluginInfo, id: number, reason: string) => {
  console.error(`Plugin ${plugin.id} was turned off: ${reason}`)
  transaction(() => {
    savePluginState(plugin, { isEnabled: false })
    saveInstalledError(id, reason)
    const name = getInstalledPlugin(id)?.manifest.name ?? plugin.id
    reportProblem({ code: 'plugin', id, name, reason })
  })
}

export const createInstalledRunner = (plugin: PluginInfo, id: number) => {
  const code = getInstalledCode(id)
  const { settings } = getPluginState(plugin)
  let box: PluginBox | null = null
  let failures = 0

  return async (article: PluginArticle) => {
    if (code === null) {
      return 'stopped'
    }
    await pause()
    try {
      box ??= await openPluginBox(code)
      const value = box(article, settings)
      failures = 0
      return { value }
    } catch (error) {
      box = null
      failures++
      const reason = toReason(error)
      if (failures === PLUGIN_MAX_FAILURES) {
        turnOff(plugin, id, reason)
        return 'stopped'
      }
      console.warn(
        `Plugin ${plugin.id} failed for "${article.title}": ${reason}`
      )
      return { value: null }
    }
  }
}

export const checkForUpdates = async (signal: AbortSignal) => {
  if (!isFeatureOn('updates')) {
    return
  }
  for (const { id, repository } of getPluginsToCheck()) {
    if (signal.aborted) {
      return
    }
    try {
      saveLatestVersion(id, (await fetchManifest(repository)).version)
    } catch (error) {
      saveLatestVersion(id, null)
      console.warn(
        `No answer about updates for ${getInstalledKey(id)}: ${toReason(error)}`
      )
    }
  }
  transaction(notifyAboutPluginUpdates)
}
