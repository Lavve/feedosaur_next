import { useCallback, useRef } from 'react'
import { fetchNextEpisode } from '@/lib/api/client'
import type { Track } from '@/types/player'

type Prepared = { after: number; episode: Promise<Track | null> }

export const useNextEpisode = (isOn: boolean) => {
  const prepared = useRef<Prepared | null>(null)

  /** Asked for before the end, since a phone may stop a silent page. */
  const prepareNext = useCallback(
    (articleId: number) => {
      if (isOn) {
        prepared.current = {
          after: articleId,
          episode: fetchNextEpisode(articleId).catch(() => null),
        }
      }
    },
    [isOn]
  )

  const getNext = useCallback(
    async (articleId: number) => {
      if (!isOn) {
        return null
      }
      if (prepared.current?.after !== articleId) {
        prepareNext(articleId)
      }
      const episode = await prepared.current?.episode
      prepared.current = null
      return episode ?? null
    },
    [isOn, prepareNext]
  )

  return { prepareNext, getNext }
}
