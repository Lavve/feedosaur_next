'use client'

import { Stack } from '@mui/material'
import FontSetting from '@/components/settings/FontSetting'
import LanguageSetting from '@/components/settings/LanguageSetting'
import PrimaryColorSetting from '@/components/settings/PrimaryColorSetting'
import TextSizeSettings from '@/components/settings/TextSizeSettings'
import ThemeModeSetting from '@/components/settings/ThemeModeSetting'
import { useAppearanceSettings } from '@/hooks/settings/useAppearanceSettings'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { AppearanceSettingsProps } from '@/types/components'

const AppearanceSettings = (props: AppearanceSettingsProps) => {
  const { appearance, changeAppearance } = useAppearanceSettings()
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)

  return (
    <Stack sx={{ gap: 2 }}>
      <LanguageSetting
        value={settings.language}
        onChange={language => changeSettings({ language })}
      />
      <ThemeModeSetting
        value={appearance.themeMode}
        onChange={themeMode => changeAppearance({ themeMode })}
      />
      <PrimaryColorSetting
        value={appearance.primaryColor}
        onChange={primaryColor => changeAppearance({ primaryColor })}
      />
      <FontSetting
        value={appearance.font}
        onChange={font => changeAppearance({ font })}
      />
      <TextSizeSettings textSize={props.textSize} />
    </Stack>
  )
}

export default AppearanceSettings
