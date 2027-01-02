import { Box } from '@mui/material'
import EventLink from '@/components/events/EventLink'
import AppNav from '@/components/layout/AppNav'
import OfflineSync from '@/components/offline/OfflineSync'
import PlayerBar from '@/components/player/PlayerBar'
import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import { getCurrentUser } from '@/lib/auth/session'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import { getCounts } from '@/lib/db/counts'
import { isFeatureOn } from '@/lib/db/features'
import { getNewSuggestions } from '@/lib/db/feedSuggestions'
import { getActivePlugins } from '@/lib/db/plugins'
import { getUserSettings } from '@/lib/db/userSettings'
import { getLibraryNav } from '@/lib/nav/getLibraryNav'
import { getSettingsNav } from '@/lib/nav/getSettingsNav'
import CountsProvider from '@/providers/CountsProvider'
import FetchProvider from '@/providers/FetchProvider'
import PlayerProvider from '@/providers/PlayerProvider'
import PluginsProvider from '@/providers/PluginsProvider'
import SearchProvider from '@/providers/SearchProvider'
import TimeProvider from '@/providers/TimeProvider'
import VibrationProvider from '@/providers/VibrationProvider'
import type { Counts } from '@/types/articles'
import type { ChildrenProps } from '@/types/components'

const NO_COUNTS: Counts = {
  categories: [],
  saved: 0,
  failingFeeds: 0,
  unreadEvents: 0,
}

const AppShell = async ({ children }: ChildrenProps) => {
  const user = await getCurrentUser()
  const {
    showsUnreadOutside,
    hasPullToRefresh,
    hasVibration,
    timeStyle,
    dateFormat,
    clockFormat,
    playbackSpeed,
    keepsUnreadUntilHeard,
    playsNextEpisode,
  } = user ? getUserSettings(user.id) : DEFAULT_USER_SETTINGS
  const hasPodcasts = isFeatureOn('podcasts')
  const canPull = hasPullToRefresh && isFeatureOn('pullToRefresh')

  return (
    <PluginsProvider plugins={user ? getActivePlugins() : []}>
      <CountsProvider
        initialCounts={user ? getCounts(user.id) : NO_COUNTS}
        showsUnreadOutside={user !== null && showsUnreadOutside}
      >
        {user && <OfflineSync />}
        {user && <EventLink />}
        <FetchProvider>
          <PlayerProvider
            initialSpeed={playbackSpeed}
            isOn={hasPodcasts}
            keepsUnreadUntilHeard={hasPodcasts && keepsUnreadUntilHeard}
            playsNextEpisode={hasPodcasts && playsNextEpisode}
          >
            <Box
              sx={{
                height: '100dvh',
                display: 'flex',
                flexDirection: { xs: 'column-reverse', md: 'row' },
              }}
            >
              <AppNav
                menus={
                  user && {
                    library: await getLibraryNav(user),
                    settings: await getSettingsNav(user),
                  }
                }
                hasNewSuggestions={
                  user !== null && getNewSuggestions(user.id).length > 0
                }
                hasUpdate={
                  user?.role === 'admin' && getAvailableUpdate() !== null
                }
              />
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  component='main'
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    overscrollBehaviorY: canPull ? undefined : 'contain',
                  }}
                >
                  <TimeProvider
                    timeStyle={timeStyle}
                    dateFormat={dateFormat}
                    clockFormat={clockFormat}
                    loadedAt={Date.now()}
                  >
                    <SearchProvider>
                      <VibrationProvider isOn={hasVibration}>
                        <div data-page>{children}</div>
                      </VibrationProvider>
                    </SearchProvider>
                  </TimeProvider>
                </Box>
                <PlayerBar />
              </Box>
            </Box>
          </PlayerProvider>
        </FetchProvider>
      </CountsProvider>
    </PluginsProvider>
  )
}

export default AppShell
