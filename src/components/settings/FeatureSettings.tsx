'use client'

import { useTranslations } from 'next-intl'
import SwitchSetting from '@/components/settings/SwitchSetting'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { FEATURES } from '@/constants/features'
import { useFeatureSettings } from '@/hooks/settings/useFeatureSettings'
import type { FeatureSettingsProps } from '@/types/components'

const FeatureSettings = (props: FeatureSettingsProps) => {
  const t = useTranslations('features')
  const { settings, change, asked, isAsking, cancel, confirm } =
    useFeatureSettings(props.settings)

  return (
    <>
      {FEATURES.map(feature => (
        <SwitchSetting
          key={feature}
          label={t(`names.${feature}`)}
          help={t(`descriptions.${feature}`)}
          isOn={settings[feature]}
          onChange={isOn => change(feature, isOn)}
        />
      ))}
      {asked && (
        <ConfirmDialog
          isOpen={isAsking}
          title={t(`turnOff.${asked}.title`)}
          text={t(`turnOff.${asked}.text`)}
          confirmLabel={t('turnOff.confirm')}
          onCancel={cancel}
          onConfirm={confirm}
        />
      )}
    </>
  )
}

export default FeatureSettings
