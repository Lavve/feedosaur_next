'use client'

import { useTranslations } from 'next-intl'
import SwitchSetting from '@/components/settings/SwitchSetting'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendUpdateSettings } from '@/lib/api/client'
import type { UpdateSettingsProps } from '@/types/components'

const UpdateSettings = (props: UpdateSettingsProps) => {
  const t = useTranslations('updates')
  const { settings, changeSettings } = useSettings(
    props.settings,
    sendUpdateSettings
  )

  return (
    <SwitchSetting
      label={t('automatic')}
      help={t('automaticHelp')}
      isOn={settings.isAutomatic}
      onChange={isAutomatic => changeSettings({ isAutomatic })}
    />
  )
}

export default UpdateSettings
