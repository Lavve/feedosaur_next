'use client'

import { WebAssetOutlined } from '@mui/icons-material'
import { Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageColumns from '@/components/layout/PageColumns'
import CornersSetting from '@/components/settings/CornersSetting'
import DateFormatSettings from '@/components/settings/DateFormatSettings'
import FontSetting from '@/components/settings/FontSetting'
import LanguageSetting from '@/components/settings/LanguageSetting'
import MessagePlaceSettings from '@/components/settings/MessagePlaceSettings'
import PrimaryColorSetting from '@/components/settings/PrimaryColorSetting'
import ResetButton from '@/components/settings/ResetButton'
import SettingGroup from '@/components/settings/SettingGroup'
import TextSizeSettings from '@/components/settings/TextSizeSettings'
import ThemeModeSetting from '@/components/settings/ThemeModeSetting'
import VibrationSetting from '@/components/settings/VibrationSetting'
import { useResetAppearance } from '@/hooks/settings/useResetAppearance'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { AppearanceSettingsProps } from '@/types/components'

const AppearanceSettings = (props: AppearanceSettingsProps) => {
  const t = useTranslations('settings')
  const {
    appearance,
    changeAppearance,
    textSize,
    saveTextSize,
    place,
    changePlace,
    isDefault,
    reset,
    resetCount,
  } = useResetAppearance(props.textSize)
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)

  const resetAll = async () => {
    if (settings.hasVibration) {
      await changeSettings({ hasVibration: false })
    }
    await reset()
  }

  return (
    <Stack sx={{ gap: 2 }}>
      <PageColumns
        left={
          <SettingGroup icon={<WebAssetOutlined />} title={t('appearanceApp')}>
            <LanguageSetting
              value={settings.language}
              onChange={language => changeSettings({ language })}
            />
            <DateFormatSettings value={settings} onChange={changeSettings} />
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
              onSave={corners => changeAppearance({ corners })}
            />
            <VibrationSetting
              isOn={settings.hasVibration}
              onChange={hasVibration => changeSettings({ hasVibration })}
            />
          </SettingGroup>
        }
        right={
          <>
            <MessagePlaceSettings place={place} onChange={changePlace} />
            <TextSizeSettings
              key={resetCount}
              textSize={textSize}
              onSave={saveTextSize}
            />
          </>
        }
      />
      <ResetButton
        label={t('resetAppearance')}
        text={t('resetAppearanceText')}
        isDisabled={isDefault && !settings.hasVibration}
        onReset={resetAll}
      />
    </Stack>
  )
}

export default AppearanceSettings
