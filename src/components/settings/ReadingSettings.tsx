'use client'

import {
  ArticleOutlined,
  MarkEmailUnreadOutlined,
  Podcasts,
  ViewListOutlined,
} from '@mui/icons-material'
import { Box, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageColumns from '@/components/layout/PageColumns'
import ArticleButtonSettings from '@/components/settings/ArticleButtonSettings'
import OfflineSetting from '@/components/settings/OfflineSetting'
import ResetButton from '@/components/settings/ResetButton'
import SettingGroup from '@/components/settings/SettingGroup'
import StepButtonsPositionSetting from '@/components/settings/StepButtonsPositionSetting'
import StepButtonsSetting from '@/components/settings/StepButtonsSetting'
import SwipeSetting from '@/components/settings/SwipeSetting'
import SwitchSetting from '@/components/settings/SwitchSetting'
import TimeStyleSetting from '@/components/settings/TimeStyleSetting'
import UnreadDaysSetting from '@/components/settings/UnreadDaysSetting'
import { SWIPE_ACTIONS } from '@/constants/swipe'
import { DEFAULT_READING_SETTINGS } from '@/constants/userSettings'
import { useIsPhoneOrTablet } from '@/hooks/settings/useIsPhoneOrTablet'
import { useOfflineSetting } from '@/hooks/settings/useOfflineSetting'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { ReadingSettingsProps } from '@/types/components'
import { hasValues } from '@/utils/hasValues'

const ReadingSettings = (props: ReadingSettingsProps) => {
  const t = useTranslations('settings')
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)
  const isPhoneOrTablet = useIsPhoneOrTablet()
  const offline = useOfflineSetting()
  const {
    keepsUnreadUntilHeard,
    playsNextEpisode,
    hasPullToRefresh,
    hasSummaryButton,
    asksBeforeSummary,
    ...others
  } = DEFAULT_READING_SETTINGS
  const defaults = {
    ...others,
    ...(props.hasPodcasts && { keepsUnreadUntilHeard, playsNextEpisode }),
    ...(props.canPullToRefresh && { hasPullToRefresh }),
    ...(props.canSummarize && { hasSummaryButton, asksBeforeSummary }),
  }
  const canPullToRefresh = props.canPullToRefresh && isPhoneOrTablet
  const reasonOff = props.canPullToRefresh
    ? 'pullToRefreshMobile'
    : 'pullToRefreshOff'
  const pullToRefreshHelp = canPullToRefresh ? 'pullToRefreshHelp' : reasonOff

  return (
    <Stack sx={{ gap: 2 }}>
      <PageColumns
        left={
          <>
            <SettingGroup
              icon={<ViewListOutlined />}
              title={t('readingGroups.list')}
            >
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
                  actions={SWIPE_ACTIONS}
                  value={settings.swipeLeft}
                  onChange={swipeLeft => changeSettings({ swipeLeft })}
                />
                <SwipeSetting
                  label={t('swipeRight')}
                  actions={SWIPE_ACTIONS}
                  value={settings.swipeRight}
                  onChange={swipeRight => changeSettings({ swipeRight })}
                />
              </Box>
              <SwitchSetting
                label={t('pullToRefresh')}
                help={t(pullToRefreshHelp)}
                isOn={props.canPullToRefresh && settings.hasPullToRefresh}
                isDisabled={!canPullToRefresh}
                onChange={hasPullToRefresh =>
                  changeSettings({ hasPullToRefresh })
                }
              />
            </SettingGroup>
            <SettingGroup
              icon={<MarkEmailUnreadOutlined />}
              title={t('readingGroups.unread')}
            >
              <UnreadDaysSetting
                value={settings.newFeedUnreadDays}
                onChange={newFeedUnreadDays =>
                  changeSettings({ newFeedUnreadDays })
                }
              />
              <SwitchSetting
                label={t('readOnScroll')}
                help={t('readOnScrollHelp')}
                isOn={settings.marksReadOnScroll}
                onChange={marksReadOnScroll =>
                  changeSettings({ marksReadOnScroll })
                }
              />
              <SwitchSetting
                label={t('unreadOutside')}
                help={t('unreadOutsideHelp')}
                isOn={settings.showsUnreadOutside}
                onChange={showsUnreadOutside =>
                  changeSettings({ showsUnreadOutside })
                }
              />
            </SettingGroup>
            <SettingGroup
              icon={<ArticleOutlined />}
              title={t('readingGroups.article')}
            >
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
                {settings.stepButtons !== 'off' && (
                  <StepButtonsPositionSetting
                    value={settings.stepButtonsPosition}
                    onChange={stepButtonsPosition =>
                      changeSettings({ stepButtonsPosition })
                    }
                  />
                )}
              </Box>
              <SwitchSetting
                label={t('smoothScroll')}
                help={t('smoothScrollHelp')}
                isOn={settings.hasSmoothScroll}
                onChange={hasSmoothScroll =>
                  changeSettings({ hasSmoothScroll })
                }
              />
            </SettingGroup>
          </>
        }
        right={
          <>
            <ArticleButtonSettings
              settings={settings}
              canSummarize={props.canSummarize}
              onChange={changeSettings}
            />
            {props.hasPodcasts && (
              <SettingGroup
                icon={<Podcasts />}
                title={t('readingGroups.podcasts')}
              >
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
                  onChange={playsNextEpisode =>
                    changeSettings({ playsNextEpisode })
                  }
                />
              </SettingGroup>
            )}
            <OfflineSetting
              support={offline.support}
              isOn={offline.isOn}
              isPending={offline.isPending}
              onChange={offline.change}
            />
          </>
        }
      />
      <ResetButton
        label={t('resetReading')}
        text={t('resetReadingText')}
        isDisabled={hasValues(settings, defaults) && !offline.isOn}
        onReset={() => {
          offline.turnOff()
          changeSettings(defaults)
        }}
      />
    </Stack>
  )
}

export default ReadingSettings
