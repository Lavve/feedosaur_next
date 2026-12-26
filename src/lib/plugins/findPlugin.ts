import { PLUGINS } from '@/plugins/registry'
import type { Plugin, PluginId } from '@/types/plugins'

export const ALL_PLUGINS: readonly (Plugin & { id: PluginId })[] = PLUGINS
