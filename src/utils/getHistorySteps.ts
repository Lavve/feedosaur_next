import type { HistoryStep } from '@/types/navigation'

/** Without steps in older browsers, which cannot tell what is in the history. */
export const getHistorySteps = (): {
  steps: HistoryStep[]
  current: number
} => {
  const { navigation } = window
  return {
    steps: (navigation?.entries() ?? []).map(({ url, sameDocument }) => ({
      url: url ?? '/',
      isLoaded: sameDocument && url !== null,
    })),
    current: navigation?.currentEntry?.index ?? -1,
  }
}
