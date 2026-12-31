import { ROUTES } from '@/constants/routes'

type Query = Record<string, string | string[] | undefined>

/** A filter opened from the page of a feed or a category goes back there. */
export const getFilterReturnPath = ({ feed, category }: Query) => {
  if (Number(feed) > 0) {
    return ROUTES.editFeed(Number(feed))
  }
  return Number(category) > 0
    ? ROUTES.editCategory(Number(category))
    : ROUTES.filters
}
