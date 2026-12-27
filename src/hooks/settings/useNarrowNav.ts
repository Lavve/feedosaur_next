import { useState } from 'react'
import {
  NARROW_NAV_COOKIE,
  NARROW_NAV_COOKIE_MAX_AGE_S,
} from '@/constants/settingsNav'

export const useNarrowNav = (startsNarrow: boolean) => {
  const [isNarrow, setIsNarrow] = useState(startsNarrow)

  const toggle = () => {
    const maxAge = isNarrow ? 0 : NARROW_NAV_COOKIE_MAX_AGE_S
    setIsNarrow(!isNarrow)
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API needs HTTPS, which many do not have at home
    document.cookie = `${NARROW_NAV_COOKIE}=1; Path=/; Max-Age=${maxAge}; SameSite=Lax`
  }

  return { isNarrow, toggle }
}
