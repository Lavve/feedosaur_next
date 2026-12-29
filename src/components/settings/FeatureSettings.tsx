'use client'

import { useTranslations } from 'next-intl'
import SwitchSetting from '@/components/settings/SwitchSetting'
import { FEATURES } from '@/constants/features'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendFeatures } from '@/lib/api/client'
import type { FeatureSettingsProps } from '@/types/components'

const FeatureSettings = (props: FeatureSettingsProps) => {
  const t = useTranslations('features')
  const { settings, changeSettings } = useSettings(props.settings, sendFeatures)

  return FEATURES.map(feature => (
    <SwitchSetting
      key={feature}
      label={t(`names.${feature}`)}
      help={t(`descriptions.${feature}`)}
      isOn={settings[feature]}
      onChange={isOn => changeSettings({ [feature]: isOn })}
    />
  ))
}

export default FeatureSettings
