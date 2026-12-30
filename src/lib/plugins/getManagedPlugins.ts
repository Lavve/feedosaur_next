import { getTranslations } from 'next-intl/server'
import { getInstalledPlugins } from '@/lib/db/installedPlugins'
import { getPluginState } from '@/lib/db/plugins'
import { ALL_PLUGINS } from '@/lib/plugins/findPlugin'
import type { InstalledPlugin, ManagedPlugin } from '@/types/plugins'
import { getInstalledKey } from '@/utils/installedPluginKey'

export const toManagedPlugin = ({
  id,
  repository,
  manifest: { name, description, version, settings },
  latestVersion,
  error,
}: InstalledPlugin): ManagedPlugin => {
  const key = getInstalledKey(id)
  return {
    id: key,
    name,
    description,
    ...getPluginState({ id: key, settings }),
    fields: Object.entries(settings).map(([settingKey, setting]) => ({
      ...setting,
      key: settingKey,
    })),
    installed: {
      id,
      repository,
      version,
      latestVersion,
      hasUpdate: latestVersion !== version,
      error,
    },
  }
}

export const getManagedPlugins = async (): Promise<ManagedPlugin[]> => {
  // The keys come from the plugins, so TypeScript cannot check them here
  const t = (await getTranslations('plugin')) as unknown as (
    key: string
  ) => string
  return [
    ...ALL_PLUGINS.map(plugin => ({
      id: plugin.id,
      name: t(`${plugin.id}.name`),
      description: t(`${plugin.id}.description`),
      ...getPluginState(plugin),
      fields: Object.entries(plugin.settings ?? {}).map(([key, setting]) => ({
        ...setting,
        key,
        label: t(`${plugin.id}.settings.${key}`),
      })),
      installed: null,
    })),
    ...getInstalledPlugins().map(toManagedPlugin),
  ]
}
