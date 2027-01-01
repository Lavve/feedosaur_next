import { CloudOffOutlined } from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import SwitchSetting from '@/components/settings/SwitchSetting'
import ThisDeviceChip from '@/components/settings/ThisDeviceChip'
import type { OfflineSettingProps } from '@/types/components'

const HELP = {
  yes: 'offlineHelp',
  needsHttps: 'offlineNeedsHttps',
  no: 'offlineUnsupported',
} as const

const OfflineSetting = ({
  support,
  isOn,
  isPending,
  onChange,
}: OfflineSettingProps) => {
  const t = useTranslations('settings')

  return (
    <SettingGroup
      icon={<CloudOffOutlined />}
      title={t('readingGroups.offline')}
      action={<ThisDeviceChip />}
    >
      <SwitchSetting
        label={t('offline')}
        help={t(HELP[support ?? 'yes'])}
        isOn={isOn}
        isDisabled={support !== 'yes' || isPending}
        onChange={onChange}
      />
    </SettingGroup>
  )
}

export default OfflineSetting
