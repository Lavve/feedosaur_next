'use client'

import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import FontSetting from '@/components/settings/FontSetting'
import PrimaryColorSetting from '@/components/settings/PrimaryColorSetting'
import TextSizeSettings from '@/components/settings/TextSizeSettings'
import ThemeModeSetting from '@/components/settings/ThemeModeSetting'
import { useAppearanceSettings } from '@/hooks/settings/useAppearanceSettings'
import type { AppearanceSettingsProps } from '@/types/components'

const AppearanceSettings = ({ textSize }: AppearanceSettingsProps) => {
  const t = useTranslations('settings')
  const { appearance, changeAppearance } = useAppearanceSettings()
  return (
    <Stack component='section' sx={{ gap: 2 }}>
      <Typography component='h2' variant='h6'>
        {t('appearance')}
      </Typography>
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
      <TextSizeSettings textSize={textSize} />
    </Stack>
  )
}

export default AppearanceSettings
