export type HistoryStep = {
  url: string
  /** False when going there would load the whole app again. */
  isLoaded: boolean
}
