import { getActivePlugins } from '@/lib/db/plugins'
import { PLUGIN_TASKS } from '@/plugins/tasks'

const TASKS: Record<
  string,
  ((signal: AbortSignal) => Promise<void>) | undefined
> = PLUGIN_TASKS

export const runPluginTasks = async (signal: AbortSignal) => {
  await Promise.all(getActivePlugins().map(({ id }) => TASKS[id]?.(signal)))
}
