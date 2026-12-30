import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { getAddFeedPath } from '@/utils/addFeedPath'
import { getSharedAddress } from '@/utils/sharedAddress'

/** Opened when another app shares a site. Keeps its address while signing in. */
export const GET = async ({ nextUrl }: NextRequest) => {
  const address = getSharedAddress(Object.fromEntries(nextUrl.searchParams))
  if (!address) {
    redirect(ROUTES.addFeed)
  }
  redirect(
    (await getCurrentUser())
      ? getAddFeedPath(address)
      : `${ROUTES.login}?${new URLSearchParams({ url: address })}`
  )
}
