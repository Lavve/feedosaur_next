import { useCallback, useRef, useState } from 'react'
import { TRUST_OWN_POSITION_MS } from '@/constants/player'
import { fetchAudioPosition, sendAudioPosition } from '@/lib/api/client'
import type { Track } from '@/types/player'

type Known = { seconds: number; savedAt: number }

const getKey = ({ articleId, url }: Track) => `${articleId} ${url}`

export const useAudioPositions = () => {
  const [positions, setPositions] = useState<Record<string, Known>>({})
  const latest = useRef(positions)

  const remember = useCallback((track: Track, known: Known) => {
    latest.current = { ...latest.current, [getKey(track)]: known }
    setPositions(latest.current)
  }, [])

  const getLatest = useCallback(
    (track: Track) => latest.current[getKey(track)]?.seconds ?? track.position,
    []
  )

  const save = useCallback(
    (track: Track, seconds: number) => {
      if (seconds === getLatest(track)) {
        return
      }
      remember(track, { seconds, savedAt: Date.now() })
      sendAudioPosition(track.articleId, track.url, seconds).catch(
        () => undefined
      )
    },
    [getLatest, remember]
  )

  /** Null when no other device has moved it. */
  const fetchMoved = useCallback(
    async (track: Track) => {
      const known = latest.current[getKey(track)]
      if (known && Date.now() - known.savedAt < TRUST_OWN_POSITION_MS) {
        return null
      }
      try {
        const seconds = await fetchAudioPosition(track.articleId, track.url)
        if (seconds === getLatest(track)) {
          return null
        }
        remember(track, { seconds, savedAt: Date.now() })
        return seconds
      } catch {
        return null
      }
    },
    [getLatest, remember]
  )

  const getPosition = useCallback(
    (track: Track) => positions[getKey(track)]?.seconds ?? track.position,
    [positions]
  )

  return { getPosition, getLatest, save, fetchMoved }
}
