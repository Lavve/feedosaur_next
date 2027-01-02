import { TouchAppOutlined } from '@mui/icons-material'
import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import SettingGroup from '@/components/settings/SettingGroup'
import SwipeSetting from '@/components/settings/SwipeSetting'
import SwitchSetting from '@/components/settings/SwitchSetting'
import { CORNER_ACTIONS } from '@/constants/swipe'
import type { ArticleButtonSettingsProps } from '@/types/components'

const BUTTONS = [
  { action: 'read', setting: 'hasReadButton' },
  { action: 'save', setting: 'hasSaveButton' },
  { action: 'filter', setting: 'hasFilterButton' },
  { action: 'open', setting: 'hasOpenButton' },
  { action: 'summarize', setting: 'hasSummaryButton' },
] as const

const ArticleButtonSettings = ({
  settings,
  canSummarize,
  onChange,
}: ArticleButtonSettingsProps) => {
  const t = useTranslations('settings')
  const titleId = useId()
  const canUse = (action: string) => action !== 'summarize' || canSummarize

  return (
    <SettingGroup
      icon={<TouchAppOutlined />}
      title={t('readingGroups.buttons')}
    >
      <SwipeSetting
        label={t('cornerButton')}
        help={t('cornerButtonHelp')}
        actions={CORNER_ACTIONS.filter(canUse)}
        value={
          canUse(settings.cornerButton) ? settings.cornerButton : 'nothing'
        }
        onChange={cornerButton => onChange({ cornerButton })}
      />
      <Typography id={titleId} variant='body2' color='secondary'>
        {t('buttonsBelow')}
      </Typography>
      <Stack role='group' aria-labelledby={titleId} sx={{ gap: 1 }}>
        {BUTTONS.filter(({ action }) => canUse(action)).map(
          ({ action, setting }) => {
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
          }
        )}
      </Stack>
      {canSummarize && (
        <SwitchSetting
          label={t('asksBeforeSummary')}
          help={t('asksBeforeSummaryHelp')}
          isOn={settings.asksBeforeSummary}
          onChange={asksBeforeSummary => onChange({ asksBeforeSummary })}
        />
      )}
    </SettingGroup>
  )
}

export default ArticleButtonSettings
