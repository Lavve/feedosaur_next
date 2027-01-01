import { ROUTES } from '@/constants/routes'
import type { HistoryStep } from '@/types/navigation'

const BASE = 'https://localhost'
const OUTSIDE = -1

/**
 * How deep in the app a page is: 0 for the articles, 1 for the pages in the
 * menus and 2 for what is opened from them. -1 is for those that sign in.
 */
export const getLevel = (address: string) => {
  const { pathname, searchParams } = new URL(address, BASE)
  if (pathname === ROUTES.home) {
    return searchParams.has('feed') ? 2 : 0
  }
  const [first, ...rest] = pathname.split('/').filter(Boolean)
  if ([ROUTES.login, ROUTES.setup, '/invite'].includes(`/${first}`)) {
    return OUTSIDE
  }
  const isInMenu =
    rest.length === 0 ||
    pathname === ROUTES.importFeeds ||
    pathname === ROUTES.suggestions ||
    (first === 'settings' && rest.length === 1)
  return isInMenu ? 1 : 2
}

/** A page without a query is the same page with one, such as a search. */
const isPage = (address: string, page: string) => {
  const step = new URL(address, BASE)
  const wanted = new URL(page, BASE)
  return (
    step.pathname === wanted.pathname &&
    (wanted.search === '' || step.search === wanted.search)
  )
}

/**
 * The closest earlier step with the page, unless another part is in between.
 * When something was opened from another menu page, that is the one to go to.
 */
export const findEarlierStep = (
  steps: HistoryStep[],
  current: number,
  page: string
) => {
  for (let index = current - 1; index >= 0; index--) {
    const { url, isLoaded } = steps[index]
    if (!isLoaded) {
      return null
    }
    if (isPage(url, page)) {
      return index
    }
    const level = getLevel(url)
    if (level <= getLevel(page)) {
      return index === current - 1 && level === 1 && getLevel(page) === 1
        ? index
        : null
    }
  }
  return null
}

/** The first of the last steps that the page takes the place of, if any. */
export const findStepToReplace = (
  steps: HistoryStep[],
  current: number,
  page: string
) => {
  const level = getLevel(page)
  const canReplace = (index: number) =>
    steps[index]?.isLoaded === true && getLevel(steps[index].url) >= level
  if (!canReplace(current)) {
    return null
  }
  let index = current
  while (canReplace(index - 1)) {
    index--
  }
  return index
}
