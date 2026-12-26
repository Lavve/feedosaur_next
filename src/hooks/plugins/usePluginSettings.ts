import { useSettings } from '@/hooks/settings/useSettings'
import { sendPluginState } from '@/lib/api/client'
import type { ManagedPlugin, PluginState } from '@/types/plugins'

export const usePluginSettings = ({
  id,
  isEnabled,
  settings,
}: ManagedPlugin) => {
  const { settings: state, changeSettings } = useSettings<PluginState>(
    { isEnabled, settings },
    changes => sendPluginState(id, changes)
  )
  return {
    ...state,
    setEnabled: (isOn: boolean) => changeSettings({ isEnabled: isOn }),
    changeSetting: (key: string, value: number) =>
      changeSettings({ settings: { ...state.settings, [key]: value } }),
  }
}
