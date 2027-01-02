export const SWIPE_START_PX = 12
export const SWIPE_DONE_PX = 72
export const SWIPE_MAX_PX = 112
/** Android uses the edges of the screen for going back. */
export const SWIPE_EDGE_PX = 24

export const SWIPE_ACTIONS = ['read', 'save', 'open', 'nothing'] as const

/** A swipe by mistake could cost money, so it cannot summarize. */
export const CORNER_ACTIONS = [
  'read',
  'save',
  'open',
  'summarize',
  'nothing',
] as const
