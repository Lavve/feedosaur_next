/** Where the menus work as in an app: on phones, and when it is installed. */
export const APP_LIKE_MEDIA =
  '(max-width: 899.95px), (display-mode: standalone)'

export const MAX_KEPT_STEPS = 20

/** What is marked when the user goes back after opening something in it. */
export const ROWS = 'li, [data-row]'

export const ROW_MARK_MS = 3000

export const PAGE_MOTION_MS = 200

export const PAGE_MOTION_PX = 32

/** Sizes in the menus above the main menu. */
export const NAV_MENU = {
  ROW_REM: 3.25,
  /** Without a summary. */
  LOW_ROW_REM: 2.5,
  TITLE_REM: 2,
  DIVIDER_PX: 17,
  /** The space inside the menu, and its border. */
  EDGES_PX: 18,
  GAP_PX: 8,
  /** The least that Popover leaves at the edge of the screen. */
  MARGIN_PX: 16,
} as const
