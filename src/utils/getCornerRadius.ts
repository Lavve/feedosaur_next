import { CORNERS } from '@/constants/theme'
import type { Corners } from '@/types/theme'

const MAX_BOX_RADIUS = 10
/** Half the height of a button, so that its ends are round. */
const MAX_BUTTON_RADIUS = 22

/** In pixels. The straighter the boxes are, the rounder are the buttons. */
export const getCornerRadius = (corners: Corners) => {
  const share = Math.min(corners / Math.max(...CORNERS), 1)
  return {
    box: MAX_BOX_RADIUS * share,
    button: Math.round(MAX_BUTTON_RADIUS * (1 - share)),
  }
}
