import { useTranslations } from 'next-intl'
import SwitchSetting from '@/components/settings/SwitchSetting'
import { useCanVibrate } from '@/hooks/settings/useCanVibrate'
import type { VibrationSettingProps } from '@/types/components'
import { vibrateOnce } from '@/utils/vibration'

const VibrationSetting = ({ isOn, onChange }: VibrationSettingProps) => {
  const t = useTranslations('settings')
  const canVibrate = useCanVibrate()

  return (
    <SwitchSetting
      label={t('vibration')}
      help={t(canVibrate ? 'vibrationHelp' : 'vibrationUnsupported')}
      isOn={isOn}
      isDisabled={!canVibrate}
      onChange={isTurnedOn => {
        if (isTurnedOn) {
          vibrateOnce()
        }
        onChange(isTurnedOn)
      }}
    />
  )
}

export default VibrationSetting
