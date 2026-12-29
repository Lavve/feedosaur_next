import type { SideNavContent } from '@/types/sideNav'

/** The start page of a menu shows the first item. */
export const findCurrentItem = (
  { groups }: Pick<SideNavContent, 'groups'>,
  pathname: string
) => {
  const items = groups.flatMap(group => group.items)
  return items.findLast(({ href }) => pathname.startsWith(href)) ?? items[0]
}
