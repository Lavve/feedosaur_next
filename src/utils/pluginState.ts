import type {
  PluginInfo,
  PluginNumberSetting,
  PluginState,
} from '@/types/plugins'

export const isAllowedNumber = (
  value: unknown,
  { min, max }: Pick<PluginNumberSetting, 'min' | 'max'>
): value is number =>
  Number.isInteger(value) && Number(value) >= min && Number(value) <= max

const parseSettings = ({ settings = {} }: PluginInfo, input: unknown) => {
  if (typeof input !== 'object' || input === null) {
    return null
  }
  const values = input as Record<string, unknown>
  const entries = Object.entries(settings).map(
    ([key, setting]) => [key, values[key], setting] as const
  )
  return entries.every(([, value, setting]) => isAllowedNumber(value, setting))
    ? Object.fromEntries(entries.map(([key, value]) => [key, Number(value)]))
    : null
}

export const parsePluginState = (
  plugin: PluginInfo,
  { isEnabled, settings }: Record<string, unknown>
): Partial<PluginState> | null => {
  if (typeof isEnabled === 'boolean' && settings === undefined) {
    return { isEnabled }
  }
  const parsed = isEnabled === undefined && parseSettings(plugin, settings)
  return parsed ? { settings: parsed } : null
}
