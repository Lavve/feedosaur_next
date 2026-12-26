import ReadingTime from '@/plugins/reading-time/ReadingTime'
import type { PluginComponents, PluginId } from '@/types/plugins'

/** Apart from the registry, which the worker uses. */
export const PLUGIN_COMPONENTS: Record<PluginId, PluginComponents> = {
  'reading-time': { articleMeta: ReadingTime },
  'full-articles': {},
}
