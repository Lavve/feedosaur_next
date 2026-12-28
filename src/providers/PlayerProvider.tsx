'use client'

import { createContext, useContext } from 'react'
import { useMediaSession } from '@/hooks/player/useMediaSession'
import { usePlayerState } from '@/hooks/player/usePlayerState'
import type { PlayerProviderProps } from '@/types/components'

export type Player = ReturnType<typeof usePlayerState>['player']

const PlayerContext = createContext<Player | null>(null)

export const usePlayer = () => {
  const player = useContext(PlayerContext)
  if (!player) {
    throw new Error('usePlayer must be used inside PlayerProvider')
  }
  return player
}

const PlayerProvider = ({ initialSpeed, children }: PlayerProviderProps) => {
  const { player, audioProps } = usePlayerState(initialSpeed)
  useMediaSession(player)

  return (
    <PlayerContext value={player}>
      {children}
      <audio {...audioProps} preload='none' hidden />
    </PlayerContext>
  )
}

export default PlayerProvider
