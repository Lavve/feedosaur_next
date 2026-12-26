import { fetchFullArticles } from '@/plugins/full-articles/fetchFullArticles'
import type { PluginId } from '@/types/plugins'

/**
 * What plugins do in the background, over and over while they are turned on.
 * Apart from the registry, since only the worker needs it.
 */
export const PLUGIN_TASKS: Partial<
  Record<PluginId, (signal: AbortSignal) => Promise<void>>
> = {
  'full-articles': fetchFullArticles,
}
