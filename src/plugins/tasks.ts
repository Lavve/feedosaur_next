import { fetchFullArticles } from '@/plugins/full-articles/fetchFullArticles'
import type { PluginId } from '@/types/plugins'

/** Apart from the registry, since only the worker needs it. */
export const PLUGIN_TASKS: Partial<
  Record<PluginId, (signal: AbortSignal) => Promise<void>>
> = {
  'full-articles': fetchFullArticles,
}
