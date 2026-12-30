import { ROUTES } from '@/constants/routes'

/** Looks for the feeds of the address at once. */
export const getAddFeedPath = (address: string) =>
  `${ROUTES.addFeed}?${new URLSearchParams({ url: address })}`
