import { type RefObject, useEffect, useState } from 'react'
import type { AudioTime } from '@/types/player'

const EVENTS = ['timeupdate', 'seeking', 'durationchange', 'emptied'] as const

const readTime = (audio: HTMLAudioElement | null): AudioTime => ({
  current: Math.floor(audio?.currentTime ?? 0),
  total: audio && Number.isFinite(audio.duration) ? audio.duration : null,
})

export const useAudioTime = (audioRef: RefObject<HTMLAudioElement | null>) => {
  const [time, setTime] = useState(() => readTime(null))

  useEffect(() => {
    const audio = audioRef.current
    const update = () => {
      const next = readTime(audio)
      setTime(shown =>
        shown.current === next.current && shown.total === next.total
          ? shown
          : next
      )
    }
    update()
    for (const name of EVENTS) {
      audio?.addEventListener(name, update)
    }
    return () => {
      for (const name of EVENTS) {
        audio?.removeEventListener(name, update)
      }
    }
  }, [audioRef])

  return time
}
