import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNotify } from '@/hooks/useNotify'
import type { Track } from '@/types/player'

export const usePlayerState = () => {
  const t = useTranslations('player')
  const { showError } = useNotify()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [track, setTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isWaiting, setIsWaiting] = useState(false)

  const play = useCallback(() => {
    // It fails when the user stops before the file is read, and onError tells the rest
    audioRef.current?.play().catch(() => undefined)
  }, [])

  const pause = useCallback(() => audioRef.current?.pause(), [])

  const start = useCallback(
    (next: Track) => {
      const audio = audioRef.current
      if (!audio) {
        return
      }
      // Safari only allows sound that starts at once when the user presses
      audio.src = next.url
      setTrack(next)
      play()
    },
    [play]
  )

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current
    if (audio) {
      const end = Number.isFinite(audio.duration) ? audio.duration : seconds
      audio.currentTime = Math.min(Math.max(seconds, 0), end)
    }
  }, [])

  const seekBy = useCallback(
    (seconds: number) => seekTo((audioRef.current?.currentTime ?? 0) + seconds),
    [seekTo]
  )

  const close = useCallback(() => {
    const audio = audioRef.current
    audio?.pause()
    audio?.removeAttribute('src')
    audio?.load()
    setTrack(null)
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    const handlePlay = ({ target }: Event) => {
      if (target !== audio) {
        audio?.pause()
        return
      }
      for (const other of document.querySelectorAll<HTMLMediaElement>(
        'audio, video'
      )) {
        if (other !== audio) {
          other.pause()
        }
      }
    }
    document.addEventListener('play', handlePlay, true)
    return () => {
      document.removeEventListener('play', handlePlay, true)
      // An element that is taken away goes on playing
      audio?.pause()
    }
  }, [])

  const audioProps = {
    ref: audioRef,
    onPlay: () => setIsPlaying(true),
    onPause: () => {
      setIsPlaying(false)
      setIsWaiting(false)
    },
    onWaiting: () => setIsWaiting(true),
    onPlaying: () => setIsWaiting(false),
    onError: () => {
      if (track) {
        setIsPlaying(false)
        setIsWaiting(false)
        showError(t('failed', { title: track.title }))
      }
    },
  }

  const player = useMemo(
    () => ({
      audioRef,
      track,
      isPlaying,
      isWaiting,
      start,
      play,
      pause,
      seekTo,
      seekBy,
      close,
    }),
    [track, isPlaying, isWaiting, start, play, pause, seekTo, seekBy, close]
  )

  return { player, audioProps }
}
