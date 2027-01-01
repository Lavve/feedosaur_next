import { TouchAppOutlined } from '@mui/icons-material'
import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import SettingGroup from '@/components/settings/SettingGroup'
import SwipeSetting from '@/components/settings/SwipeSetting'
import SwitchSetting from '@/components/settings/SwitchSetting'
import type { ArticleButtonSettingsProps } from '@/types/components'

const BUTTONS = [
  { action: 'read', setting: 'hasReadButton' },
  { action: 'save', setting: 'hasSaveButton' },
  { action: 'filter', setting: 'hasFilterButton' },
  { action: 'open', setting: 'hasOpenButton' },
] as const

const ArticleButtonSettings = ({
  settings,
  onChange,
}: ArticleButtonSettingsProps) => {
  const t = useTranslations('settings')
  const titleId = useId()

  return (
    <SettingGroup
      icon={<TouchAppOutlined />}
      title={t('readingGroups.buttons')}
    >
      <SwipeSetting
        label={t('cornerButton')}
        help={t('cornerButtonHelp')}
        value={settings.cornerButton}
        onChange={cornerButton => onChange({ cornerButton })}
      />
      <Typography id={titleId} variant='body2' color='secondary'>
        {t('buttonsBelow')}
      </Typography>
      <Stack role='group' aria-labelledby={titleId} sx={{ gap: 1 }}>
        {BUTTONS.map(({ action, setting }) => {
          const isInCorner = action === settings.cornerButton

          return (
            <SwitchSetting
              key={action}
              label={t(`articleButtons.${action}`)}
              help={isInCorner ? t('buttonInCorner') : undefined}
              isOn={settings[setting] && !isInCorner}
              isDisabled={isInCorner}
              onChange={isOn => onChange({ [setting]: isOn })}
            />
          )
        })}
      </Stack>
    </SettingGroup>
  )
}

export default ArticleButtonSettings
