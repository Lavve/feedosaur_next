import { useEffect } from 'react'
import { SKIP_BACK_SECONDS, SKIP_FORWARD_SECONDS } from '@/constants/player'
import type { Player } from '@/providers/PlayerProvider'

const POSITION_EVENTS = [
  'loadedmetadata',
  'play',
  'seeked',
  'ratechange',
] as const

const setHandler = (
  action: MediaSessionAction,
  handler: MediaSessionActionHandler | null
) => {
  try {
    navigator.mediaSession.setActionHandler(action, handler)
  } catch {
    // Browsers know different actions
  }
}

/** The lock screen and the media keys. */
export const useMediaSession = ({
  audioRef,
  track,
  play,
  pause,
  seekTo,
  seekBy,
}: Player) => {
  useEffect(() => {
    if (!track || !('mediaSession' in navigator)) {
      return
    }
    const { mediaSession } = navigator
    const audio = audioRef.current
    const actions: Partial<
      Record<MediaSessionAction, MediaSessionActionHandler>
    > = {
      play,
      pause,
      seekbackward: ({ seekOffset }) =>
        seekBy(-(seekOffset ?? SKIP_BACK_SECONDS)),
      seekforward: ({ seekOffset }) =>
        seekBy(seekOffset ?? SKIP_FORWARD_SECONDS),
      seekto: ({ seekTime }) => seekTo(seekTime ?? 0),
    }
    const names = Object.keys(actions) as MediaSessionAction[]
    const updatePosition = () => {
      if (audio && Number.isFinite(audio.duration)) {
        mediaSession.setPositionState?.({
          duration: audio.duration,
          position: Math.min(audio.currentTime, audio.duration),
          playbackRate: audio.playbackRate,
        })
      }
    }

    mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.feedTitle,
      artwork: track.imageUrl ? [{ src: track.imageUrl }] : [],
    })
    for (const name of names) {
      setHandler(name, actions[name] ?? null)
    }
    for (const name of POSITION_EVENTS) {
      audio?.addEventListener(name, updatePosition)
    }
    return () => {
      mediaSession.metadata = null
      for (const name of names) {
        setHandler(name, null)
      }
      for (const name of POSITION_EVENTS) {
        audio?.removeEventListener(name, updatePosition)
      }
    }
  }, [audioRef, track, play, pause, seekTo, seekBy])
}
