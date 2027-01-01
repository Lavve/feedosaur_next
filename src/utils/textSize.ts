import { DEVICE_COOKIE_MAX_AGE_S } from '@/constants/app'
import {
  BROWSER_TEXT_SIZE,
  DEFAULT_TEXT_SIZE,
  TEXT_SIZE_COOKIE,
  TEXT_SIZE_LIMITS,
} from '@/constants/textSize'
import { TEXT_SIZE_VARIABLE } from '@/constants/theme'
import type { TextSize, TextSizeStyle } from '@/types/theme'

const parsePart = (value: string | undefined, part: keyof TextSize) => {
  const size = Number(value)
  const { min, max } = TEXT_SIZE_LIMITS[part]
  return Number.isInteger(size) && size >= min && size <= max
    ? size
    : DEFAULT_TEXT_SIZE[part]
}

export const parseTextSize = (cookie: string | undefined): TextSize => {
  const [app, article] = cookie?.split('-') ?? []
  return { app: parsePart(app, 'app'), article: parsePart(article, 'article') }
}

export const createTextSizeCookie = ({ app, article }: TextSize) =>
  `${TEXT_SIZE_COOKIE}=${app}-${article}; path=/; max-age=${DEVICE_COOKIE_MAX_AGE_S}; samesite=lax`

/**
 * For <html>. A percentage keeps the size that the user has chosen in the
 * browser. The articles are not affected by the size of the app.
 */
export const getTextSizeStyle = ({
  app,
  article,
}: TextSize): TextSizeStyle => ({
  fontSize: `${(app / BROWSER_TEXT_SIZE) * 100}%`,
  [TEXT_SIZE_VARIABLE]: `${article / app}rem`,
})
