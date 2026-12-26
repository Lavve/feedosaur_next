import { setImmediate as pause } from 'node:timers/promises'
import { PLUGIN_MAX_FAILURES } from '@/constants/plugins'
import { transaction } from '@/lib/db/client'
import {
  getInstalledCode,
  getPluginsToCheck,
  saveInstalledError,
  saveLatestVersion,
} from '@/lib/db/installedPlugins'
import { getPluginState, savePluginState } from '@/lib/db/plugins'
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
  })
}

/** Returns "stopped" when the plugin has failed too many times. */
export const createInstalledRunner = (plugin: PluginInfo, id: number) => {
  const code = getInstalledCode(id)
  const { settings } = getPluginState(plugin)
  let box: PluginBox | null = null
  let failures = 0

  return async (article: PluginArticle) => {
    if (code === null) {
      return 'stopped'
    }
    // A slow plugin must not keep the feeds waiting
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

/** Only looks: an administrator decides when to update. */
export const checkForUpdates = async (signal: AbortSignal) => {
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
}
