'use client'

import { Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import CornersSetting from '@/components/settings/CornersSetting'
import FontSetting from '@/components/settings/FontSetting'
import LanguageSetting from '@/components/settings/LanguageSetting'
import PrimaryColorSetting from '@/components/settings/PrimaryColorSetting'
import ResetButton from '@/components/settings/ResetButton'
import TextSizeSettings from '@/components/settings/TextSizeSettings'
import ThemeModeSetting from '@/components/settings/ThemeModeSetting'
import { useResetAppearance } from '@/hooks/settings/useResetAppearance'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { AppearanceSettingsProps } from '@/types/components'

const AppearanceSettings = (props: AppearanceSettingsProps) => {
  const t = useTranslations('settings')
  const {
    appearance,
    previewAppearance,
    changeAppearance,
    textSize,
    saveTextSize,
    isDefault,
    reset,
    resetCount,
  } = useResetAppearance(props.textSize)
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
      <CornersSetting
        value={appearance.corners}
        onDrag={corners => previewAppearance({ corners })}
        onSave={corners => changeAppearance({ corners })}
      />
      <TextSizeSettings
        key={resetCount}
        textSize={textSize}
        onSave={saveTextSize}
      />
      <ResetButton
        label={t('resetAppearance')}
        text={t('resetAppearanceText')}
        isDisabled={isDefault}
        onReset={reset}
      />
    </Stack>
  )
}

export default AppearanceSettings
