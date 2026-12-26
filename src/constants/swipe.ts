/** Before this, it may still be a tap or the start of a scroll. */
export const SWIPE_START_PX = 12
/** How far the row has to be dragged for something to happen. */
export const SWIPE_DONE_PX = 72
export const SWIPE_MAX_PX = 112
/** Android uses the edges of the screen for going back. */
export const SWIPE_EDGE_PX = 24

export const SWIPE_ACTIONS = ['read', 'save', 'open', 'nothing'] as const
