import { getTranslations } from 'next-intl/server'
import { getPluginState } from '@/lib/db/plugins'
import { ALL_PLUGINS } from '@/lib/plugins/findPlugin'
import type { ManagedPlugin } from '@/types/plugins'

export const getManagedPlugins = async (): Promise<ManagedPlugin[]> => {
  // The keys come from the plugins, so TypeScript cannot check them here
  const t = (await getTranslations('plugin')) as unknown as (
    key: string
  ) => string
  return ALL_PLUGINS.map(plugin => ({
    id: plugin.id,
    name: t(`${plugin.id}.name`),
    description: t(`${plugin.id}.description`),
    ...getPluginState(plugin),
    fields: Object.entries(plugin.settings ?? {}).map(([key, setting]) => ({
      ...setting,
      key,
      label: t(`${plugin.id}.settings.${key}`),
    })),
  }))
}
