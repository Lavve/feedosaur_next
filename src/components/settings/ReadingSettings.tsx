'use client'

import { Stack, ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingRow from '@/components/settings/SettingRow'
import SwipeSetting from '@/components/settings/SwipeSetting'
import UnreadDaysSetting from '@/components/settings/UnreadDaysSetting'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { ReadingSettingsProps } from '@/types/components'

const ReadingSettings = (props: ReadingSettingsProps) => {
  const t = useTranslations('settings')
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)
  return (
    <Stack sx={{ gap: 2 }}>
      <SettingRow label={t('articleOrder')} labelId='article-order'>
        <ToggleButtonGroup
          exclusive
          color='primary'
          aria-labelledby='article-order'
          value={settings.articleOrder}
          onChange={(_event, articleOrder) =>
            // Null when the chosen one is clicked again
            articleOrder && changeSettings({ articleOrder })
          }
        >
          <ToggleButton value='newest'>{t('newestFirst')}</ToggleButton>
          <ToggleButton value='oldest'>{t('oldestFirst')}</ToggleButton>
        </ToggleButtonGroup>
      </SettingRow>
      <UnreadDaysSetting
        value={settings.newFeedUnreadDays}
        onChange={newFeedUnreadDays => changeSettings({ newFeedUnreadDays })}
      />
      <SwipeSetting
        label={t('swipeRight')}
        value={settings.swipeRight}
        onChange={swipeRight => changeSettings({ swipeRight })}
      />
      <SwipeSetting
        label={t('swipeLeft')}
        value={settings.swipeLeft}
        onChange={swipeLeft => changeSettings({ swipeLeft })}
      />
    </Stack>
  )
}

export default ReadingSettings
