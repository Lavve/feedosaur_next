import type { MessagePlace } from '@/types/theme'

export const MESSAGE_VERTICAL = ['top', 'bottom'] as const
export const MESSAGE_HORIZONTAL = ['left', 'center', 'right'] as const

export const DEFAULT_MESSAGE_PLACE: MessagePlace = {
  vertical: 'bottom',
  horizontal: 'center',
}

export const MESSAGE_PLACE_COOKIE = 'message-place'
