import { DEVICE_COOKIE_MAX_AGE_S } from '@/constants/app'
import {
  DEFAULT_MESSAGE_PLACE,
  MESSAGE_HORIZONTAL,
  MESSAGE_PLACE_COOKIE,
  MESSAGE_VERTICAL,
} from '@/constants/messagePlace'
import type { MessagePlace } from '@/types/theme'

export const parseMessagePlace = (cookie: string | undefined): MessagePlace => {
  const [vertical, horizontal] = cookie?.split('-') ?? []
  return {
    vertical:
      MESSAGE_VERTICAL.find(place => place === vertical) ??
      DEFAULT_MESSAGE_PLACE.vertical,
    horizontal:
      MESSAGE_HORIZONTAL.find(place => place === horizontal) ??
      DEFAULT_MESSAGE_PLACE.horizontal,
  }
}

export const createMessagePlaceCookie = ({
  vertical,
  horizontal,
}: MessagePlace) =>
  `${MESSAGE_PLACE_COOKIE}=${vertical}-${horizontal}; path=/; max-age=${DEVICE_COOKIE_MAX_AGE_S}; samesite=lax`
