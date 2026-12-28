import { ROUTES } from '@/constants/routes'
import { FORMATS } from '@/lib/notifications/formats'
import { listItems } from '@/lib/notifications/listItems'
import type { Describe, PluginDetails } from '@/types/notifications'

export const describePlugins: Describe<PluginDetails> = (
  { plugins },
  { kind, locale }
) => {
  const { clean } = FORMATS[kind]
  const [first] = plugins
  return {
    itemCount: plugins.length,
    getValues: shownCount => ({
      count: String(plugins.length),
      plugins: listItems(
        plugins,
        shownCount,
        locale,
        ({ name, version }) => `• ${clean(name)} ${clean(version)}`
      ),
      plugin: clean(first.name),
      pluginversion: clean(first.version),
    }),
    link: ROUTES.plugins,
    data: { count: plugins.length, plugins },
  }
}
