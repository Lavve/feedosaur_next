import { Suspense } from 'react'
import PluginBoundary from '@/components/plugins/PluginBoundary'
import { PLUGIN_COMPONENTS } from '@/plugins/components'
import { useActivePlugins } from '@/providers/PluginsProvider'
import type { PluginSlotProps } from '@/types/components'

const PluginSlot = ({ name, article, separator }: PluginSlotProps) =>
  useActivePlugins().map(({ id, settings }) => {
    const Component = PLUGIN_COMPONENTS[id][name]
    const data = article.pluginData[id] ?? null
    return (
      Component &&
      data !== null && (
        // Suspense lets the server skip a plugin that fails, and the boundary
        // does the same in the browser
        <Suspense key={id}>
          <PluginBoundary id={id}>
            {separator}
            <Component article={article} data={data} settings={settings} />
          </PluginBoundary>
        </Suspense>
      )
    )
  })

export default PluginSlot
