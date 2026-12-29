import { NAV_MENU } from '@/constants/navigation'
import type { SideNavContent } from '@/types/sideNav'

const getRemInPixels = () =>
  Number.parseFloat(getComputedStyle(document.documentElement).fontSize)

/**
 * The space that is not for the menu, and a media query for screens that are
 * too low for it with summaries. It follows the size of the text.
 */
export const getNavMenuHeight = (
  { groups, hasSignOut, link }: SideNavContent,
  anchor: HTMLElement | null
) => {
  if (!anchor) {
    return { space: 0, tooLow: '@media (max-height: 0px)' }
  }
  const items = groups.flatMap(group => group.items).length
  const titles = groups.filter(({ title }) => title).length
  const extra = [hasSignOut, link].filter(Boolean).length
  const rem =
    items * NAV_MENU.ROW_REM +
    titles * NAV_MENU.TITLE_REM +
    extra * NAV_MENU.LOW_ROW_REM
  const space =
    window.innerHeight -
    anchor.getBoundingClientRect().top +
    NAV_MENU.GAP_PX +
    NAV_MENU.MARGIN_PX
  const height =
    rem * getRemInPixels() + extra * NAV_MENU.DIVIDER_PX + NAV_MENU.EDGES_PX
  return {
    space,
    tooLow: `@media (max-height: ${Math.ceil(height + space) - 0.05}px)`,
  }
}
