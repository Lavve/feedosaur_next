import type { StepButtonsPosition } from '@/types/userSettings'

/** Moves the actions of an open article, which are at the bottom left. */
export const makeRoomForStepButtons = (
  position: StepButtonsPosition,
  isTouchOnly: boolean
) => {
  const touch = isTouchOnly ? ' and (pointer: coarse)' : ''
  if (position === 'center') {
    return { [`@media all${touch}`]: { '--article-actions-split': 'auto' } }
  }
  // On wider screens the buttons are beside the article
  return position === 'left'
    ? {
        [`@media (max-width: 1064px)${touch}`]: {
          '--article-actions-side': 'flex-end',
        },
      }
    : {}
}
