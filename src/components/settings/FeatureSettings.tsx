'use client'

import { DnsOutlined, PeopleOutlined } from '@mui/icons-material'
import { Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import SwitchSetting from '@/components/settings/SwitchSetting'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { FEATURE_GROUPS } from '@/constants/features'
import { useFeatureSettings } from '@/hooks/settings/useFeatureSettings'
import type { FeatureSettingsProps } from '@/types/components'

const GROUPS = [
  { name: 'users', icon: <PeopleOutlined /> },
  { name: 'server', icon: <DnsOutlined /> },
] as const

const FeatureSettings = (props: FeatureSettingsProps) => {
  const t = useTranslations('features')
  const { settings, change, asked, isAsking, cancel, confirm } =
    useFeatureSettings(props.settings)

  return (
    <Stack sx={{ gap: 4 }}>
      {GROUPS.map(({ name, icon }) => (
        <SettingGroup key={name} icon={icon} title={t(`groups.${name}`)}>
          {FEATURE_GROUPS[name].map(feature => (
            <SwitchSetting
              key={feature}
              label={t(`names.${feature}`)}
              help={t(
                `descriptions.${feature}.${settings[feature] ? 'on' : 'off'}`
              )}
              isOn={settings[feature]}
              onChange={isOn => change(feature, isOn)}
            />
          ))}
        </SettingGroup>
      ))}
      {asked && (
        <ConfirmDialog
          isOpen={isAsking}
          title={t(`turnOff.${asked}.title`)}
          text={t(`turnOff.${asked}.text`, props.use)}
          confirmLabel={t('turnOff.confirm')}
          onCancel={cancel}
          onConfirm={confirm}
        />
      )}
    </Stack>
  )
}

export default FeatureSettings
