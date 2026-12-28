import { useTranslations } from 'next-intl'
import SwitchSetting from '@/components/settings/SwitchSetting'
import CheckboxList from '@/components/ui/CheckboxList'
import type { TemplateTargetsProps } from '@/types/components'

const TemplateTargets = ({
  targets,
  targetIds,
  onChange,
}: TemplateTargetsProps) => {
  const t = useTranslations('notifications')

  return (
    <>
      <SwitchSetting
        label={t('sendToAll')}
        help={t('sendToAllHelp')}
        isOn={targetIds === null}
        onChange={isOn => onChange(isOn ? null : targets.map(({ id }) => id))}
      />
      {targetIds && (
        <CheckboxList
          label={t('sendTo')}
          items={targets}
          chosen={targetIds}
          error={
            targetIds.length === 0
              ? t(targets.length > 0 ? 'chooseTarget' : 'nothingToChoose')
              : null
          }
          onChange={onChange}
        />
      )}
    </>
  )
}

export default TemplateTargets
