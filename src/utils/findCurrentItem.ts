import { ROUTES } from '@/constants/routes'
import type { SideNavContent } from '@/types/sideNav'

/** The start page of the settings shows the appearance. */
export const findCurrentItem = (
  { groups }: Pick<SideNavContent, 'groups'>,
  pathname: string
) => {
  const items = groups.flatMap(group => group.items)
  return (
    items.findLast(({ href }) => pathname.startsWith(href)) ??
    items.find(({ href }) => href === ROUTES.appearance) ??
    items[0]
  )
}
