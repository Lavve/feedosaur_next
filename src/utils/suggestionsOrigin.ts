import type { SuggestionsOrigin } from '@/types/suggestions'

/** Null when the page was opened from the menu, where nothing is above it. */
export const getSuggestionsOrigin = (
  from: string | string[] | undefined
): SuggestionsOrigin | null =>
  from === 'feeds' || from === 'addFeed' ? from : null
