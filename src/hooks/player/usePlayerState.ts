import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SAVE_EVERY_SECONDS } from '@/constants/player'
import { useAudioPositions } from '@/hooks/player/useAudioPositions'
import { useNextEpisode } from '@/hooks/player/useNextEpisode'
import { usePlaybackSpeed } from '@/hooks/player/usePlaybackSpeed'
import { useNotify } from '@/hooks/useNotify'
import type { Track } from '@/types/player'
import { getPlaceToKeep, isHeard } from '@/utils/audioPosition'

export const usePlayerState = (
  initialSpeed: number,
  playsNext: boolean,
  onHeard: (articleId: number) => void
) => {
  const t = useTranslations('player')
  const { showError } = useNotify()
  const { getPosition, getLatest, save, fetchMoved } = useAudioPositions()
  const { prepareNext, getNext } = useNextEpisode(playsNext)
  const audioRef = useRef<HTMLAudioElement>(null)
  const { speed, changeSpeed } = usePlaybackSpeed(audioRef, initialSpeed)
  const trackRef = useRef<Track | null>(null)
  /** Where to start when the file has been read. Null once that is done. */
  const startAt = useRef<number | null>(0)
  const wasHeard = useRef(false)
  /** Counts what the user does, so that a late answer changes nothing. */
  const moves = useRef(0)
  const [track, setTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isWaiting, setIsWaiting] = useState(false)

  const keepPlace = useCallback(() => {
    const audio = audioRef.current
    if (
      audio &&
      trackRef.current &&
      startAt.current === null &&
      Number.isFinite(audio.duration)
    ) {
      save(trackRef.current, getPlaceToKeep(audio.currentTime, audio.duration))
    }
  }, [save])

  const moveTo = useCallback((seconds: number) => {
    const audio = audioRef.current
    if (!audio || startAt.current !== null) {
      startAt.current = Math.max(seconds, 0)
      return
    }
    const end = Number.isFinite(audio.duration) ? audio.duration : seconds
    audio.currentTime = Math.min(Math.max(seconds, 0), end)
  }, [])

  const seekTo = useCallback(
    (seconds: number) => {
      moves.current++
      moveTo(seconds)
    },
    [moveTo]
  )

  const seekBy = useCallback(
    (seconds: number) =>
      seekTo((startAt.current ?? audioRef.current?.currentTime ?? 0) + seconds),
    [seekTo]
  )

  const play = useCallback(async () => {
    const current = trackRef.current
    // It fails when the user stops before the file is read, and onError tells the rest
    audioRef.current?.play().catch(() => undefined)
    if (!current) {
      return
    }
    const move = ++moves.current
    const moved = await fetchMoved(current)
    if (moved !== null && moves.current === move) {
      moveTo(moved)
    }
  }, [fetchMoved, moveTo])

  const pause = useCallback(() => audioRef.current?.pause(), [])

  const start = useCallback(
    (next: Track) => {
      const audio = audioRef.current
      if (!audio) {
        return
      }
      keepPlace()
      trackRef.current = next
      startAt.current = getLatest(next)
      // Safari only allows sound that starts at once when the user presses
      audio.src = next.url
      setTrack(next)
      play()
    },
    [keepPlace, getLatest, play]
  )

  const close = useCallback(() => {
    const audio = audioRef.current
    keepPlace()
    moves.current++
    trackRef.current = null
    audio?.pause()
    audio?.removeAttribute('src')
    audio?.load()
    setTrack(null)
  }, [keepPlace])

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

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        keepPlace()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility)
  }, [keepPlace])

  const audioProps = {
    ref: audioRef,
    onLoadedMetadata: () => {
      const audio = audioRef.current
      if (audio && startAt.current) {
        audio.currentTime = startAt.current
      }
      startAt.current = null
    },
    onTimeUpdate: () => {
      const current = trackRef.current
      const seconds = audioRef.current?.currentTime ?? 0
      if (
        current &&
        Math.abs(seconds - getLatest(current)) >= SAVE_EVERY_SECONDS
      ) {
        keepPlace()
      }
      const total = audioRef.current?.duration ?? 0
      const isNowHeard = startAt.current === null && isHeard(seconds, total)
      if (current && isNowHeard && !wasHeard.current) {
        onHeard(current.articleId)
        prepareNext(current.articleId)
      }
      wasHeard.current = isNowHeard
    },
    onPlay: () => setIsPlaying(true),
    onPause: () => {
      setIsPlaying(false)
      setIsWaiting(false)
      keepPlace()
    },
    onEnded: async () => {
      if (!trackRef.current) {
        return
      }
      const move = moves.current
      const next = await getNext(trackRef.current.articleId)
      if (next && moves.current === move) {
        start(next)
      }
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
      speed,
      getPosition,
      start,
      play,
      pause,
      seekTo,
      seekBy,
      changeSpeed,
      close,
    }),
    [
      track,
      isPlaying,
      isWaiting,
      speed,
      getPosition,
      start,
      play,
      pause,
      seekTo,
      seekBy,
      changeSpeed,
      close,
    ]
  )

  return { player, audioProps }
}
