import { PLUGINS } from '@/plugins/registry'
import type { Plugin, PluginId } from '@/types/plugins'

export const ALL_PLUGINS: readonly (Plugin & { id: PluginId })[] = PLUGINS

export const findPlugin = (id: string) =>
  ALL_PLUGINS.find(plugin => plugin.id === id)
