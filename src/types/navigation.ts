import type { KeptList } from '@/types/articles'

export type HistoryStep = {
  url: string
  /** False when going there would load the whole app again. */
  isLoaded: boolean
}

export type Place = {
  top: number
  /** The article at the top, since the rows can get another height. */
  row: { id: string; top: number } | null
}

/** How a page was chosen, when the address does not tell. */
export type Way = 'back' | 'aside'

export type Motion = 'forward' | 'back'

/** What is remembered about a step in the history. */
export type KeptStep = {
  place?: Place
  list?: KeptList
  /** The link that the user followed from a row in the page. */
  opened?: string
}
