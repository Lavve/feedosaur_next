'use client'

import { createContext, useContext, useMemo } from 'react'
import { useMarkHeard } from '@/hooks/player/useMarkHeard'
import { useMediaSession } from '@/hooks/player/useMediaSession'
import { usePlayerState } from '@/hooks/player/usePlayerState'
import type { PlayerProviderProps } from '@/types/components'
import type { HeardArticle } from '@/types/player'

export type Player = ReturnType<typeof usePlayerState>['player']

const PlayerContext = createContext<Player | null>(null)

export const usePlayer = () => {
  const player = useContext(PlayerContext)
  if (!player) {
    throw new Error('usePlayer must be used inside PlayerProvider')
  }
  return player
}

const HeardContext = createContext<{
  heard: HeardArticle | null
  keepsUnread: boolean
}>({ heard: null, keepsUnread: false })

/** Apart from the player, so that lists are not rendered when it changes. */
export const useHeard = () => useContext(HeardContext)

const PlayerProvider = ({
  initialSpeed,
  keepsUnreadUntilHeard,
  playsNextEpisode,
  children,
}: PlayerProviderProps) => {
  const { heard, markHeard } = useMarkHeard(
    keepsUnreadUntilHeard || playsNextEpisode
  )
  const heardState = useMemo(
    () => ({ heard, keepsUnread: keepsUnreadUntilHeard }),
    [heard, keepsUnreadUntilHeard]
  )
  const { player, audioProps } = usePlayerState(
    initialSpeed,
    playsNextEpisode,
    markHeard
  )
  useMediaSession(player)

  return (
    <PlayerContext value={player}>
      <HeardContext value={heardState}>{children}</HeardContext>
      <audio {...audioProps} preload='none' hidden />
    </PlayerContext>
  )
}

export default PlayerProvider
