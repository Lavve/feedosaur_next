import { END_SECONDS, START_SECONDS } from '@/constants/player'
import type { Track } from '@/types/player'

/** The place to go on from the next time. 0 is from the beginning. */
export const getPlaceToKeep = (current: number, total: number) =>
  current < START_SECONDS || total - current < END_SECONDS
    ? 0
    : Math.floor(current)

/** A short sound has to be past the middle too. */
export const isHeard = (current: number, total: number) =>
  total - current < END_SECONDS && current > total / 2

export const isSameTrack = (a: Track | null, b: Track) =>
  a?.articleId === b.articleId && a.url === b.url
