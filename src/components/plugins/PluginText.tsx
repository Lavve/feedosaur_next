import type { PluginComponentProps } from '@/types/plugins'

/** For plugins from other repositories, which hand over a finished text. */
const PluginText = ({ data }: PluginComponentProps) => String(data)

export default PluginText
