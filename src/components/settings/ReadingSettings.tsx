'use client'

import { Box, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import ResetButton from '@/components/settings/ResetButton'
import StepButtonsPositionSetting from '@/components/settings/StepButtonsPositionSetting'
import StepButtonsSetting from '@/components/settings/StepButtonsSetting'
import SwipeSetting from '@/components/settings/SwipeSetting'
import SwitchSetting from '@/components/settings/SwitchSetting'
import TimeStyleSetting from '@/components/settings/TimeStyleSetting'
import UnreadDaysSetting from '@/components/settings/UnreadDaysSetting'
import { DEFAULT_READING_SETTINGS } from '@/constants/userSettings'
import { useIsAndroid } from '@/hooks/settings/useIsAndroid'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { ReadingSettingsProps } from '@/types/components'
import { hasValues } from '@/utils/hasValues'

const ReadingSettings = (props: ReadingSettingsProps) => {
  const t = useTranslations('settings')
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)
  const isAndroid = useIsAndroid()
  const { keepsUnreadUntilHeard, playsNextEpisode, ...others } =
    DEFAULT_READING_SETTINGS
  const defaults = props.hasPodcasts ? DEFAULT_READING_SETTINGS : others

  return (
    <Stack sx={{ gap: 2 }}>
      <UnreadDaysSetting
        value={settings.newFeedUnreadDays}
        onChange={newFeedUnreadDays => changeSettings({ newFeedUnreadDays })}
      />
      <TimeStyleSetting
        value={settings.timeStyle}
        onChange={timeStyle => changeSettings({ timeStyle })}
      />
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <SwipeSetting
          label={t('swipeLeft')}
          value={settings.swipeLeft}
          onChange={swipeLeft => changeSettings({ swipeLeft })}
        />
        <SwipeSetting
          label={t('swipeRight')}
          value={settings.swipeRight}
          onChange={swipeRight => changeSettings({ swipeRight })}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <StepButtonsSetting
          value={settings.stepButtons}
          onChange={stepButtons => changeSettings({ stepButtons })}
        />
        <StepButtonsPositionSetting
          value={settings.stepButtonsPosition}
          isDisabled={settings.stepButtons === 'off'}
          onChange={stepButtonsPosition =>
            changeSettings({ stepButtonsPosition })
          }
        />
      </Box>
      <SwitchSetting
        label={t('readOnScroll')}
        help={t('readOnScrollHelp')}
        isOn={settings.marksReadOnScroll}
        onChange={marksReadOnScroll => changeSettings({ marksReadOnScroll })}
      />
      {props.hasPodcasts && (
        <>
          <SwitchSetting
            label={t('unreadUntilHeard')}
            help={t('unreadUntilHeardHelp')}
            isOn={settings.keepsUnreadUntilHeard}
            onChange={keepsUnreadUntilHeard =>
              changeSettings({ keepsUnreadUntilHeard })
            }
          />
          <SwitchSetting
            label={t('playsNextEpisode')}
            help={t('playsNextEpisodeHelp')}
            isOn={settings.playsNextEpisode}
            onChange={playsNextEpisode => changeSettings({ playsNextEpisode })}
          />
        </>
      )}
      <SwitchSetting
        label={t('smoothScroll')}
        help={t('smoothScrollHelp')}
        isOn={settings.hasSmoothScroll}
        onChange={hasSmoothScroll => changeSettings({ hasSmoothScroll })}
      />
      <SwitchSetting
        label={t('pullToRefresh')}
        help={t('pullToRefreshHelp')}
        isOn={settings.hasPullToRefresh}
        isDisabled={!isAndroid}
        onChange={hasPullToRefresh => changeSettings({ hasPullToRefresh })}
      />
      <SwitchSetting
        label={t('unreadOutside')}
        help={t('unreadOutsideHelp')}
        isOn={settings.showsUnreadOutside}
        onChange={showsUnreadOutside => changeSettings({ showsUnreadOutside })}
      />
      <ResetButton
        label={t('resetReading')}
        text={t('resetReadingText')}
        isDisabled={hasValues(settings, defaults)}
        onReset={() => changeSettings(defaults)}
      />
    </Stack>
  )
}

export default ReadingSettings
