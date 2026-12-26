'use client'

import { Stack, Typography } from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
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
  const t = useTranslations('settings')
  const router = useRouter()
  const { appearance, changeAppearance } = useAppearanceSettings()
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)
  return (
    <Stack component='section' sx={{ gap: 2 }}>
      <Typography component='h2' variant='h6'>
        {t('appearance')}
      </Typography>
      <LanguageSetting
        value={settings.language}
        onChange={async language => {
          await changeSettings({ language })
          router.refresh()
        }}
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
