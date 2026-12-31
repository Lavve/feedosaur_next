import type { ROUTES } from '@/constants/routes'

/** Keeps the address that someone wanted to add, until they have signed in. */
export const getLoginPath = (
  route: typeof ROUTES.login | typeof ROUTES.loginCode,
  sharedAddress: string
) =>
  sharedAddress
    ? `${route}?${new URLSearchParams({ url: sharedAddress })}`
    : route
