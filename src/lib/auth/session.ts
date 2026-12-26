import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { SESSION_COOKIE, SESSION_COOKIE_MAX_AGE_S } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import {
  createSession,
  deleteOtherSessions,
  deleteSession,
  getSessionUser,
  getUserDevices,
} from '@/lib/db/sessions'
import { hasUsers } from '@/lib/db/users'
import { getDeviceName } from '@/utils/deviceName'

const getToken = async () => (await cookies()).get(SESSION_COOKIE)?.value

/** Returns null when nobody is signed in. Use it in actions and API routes. */
export const getCurrentUser = cache(async () => {
  const token = await getToken()
  return token ? getSessionUser(token) : null
})

/** For pages: sends visitors to sign-in, or to setup on a new installation. */
export const requireUser = async () => {
  const user = await getCurrentUser()
  if (!user) {
    redirect(hasUsers() ? ROUTES.login : ROUTES.setup)
  }
  return user
}

/** For pages that only administrators may see. */
export const requireAdmin = async () => {
  const user = await requireUser()
  if (user.role !== 'admin') {
    redirect(ROUTES.settings)
  }
  return user
}

export const startSession = async (userId: number) => {
  const requestHeaders = await headers()
  const token = createSession(
    userId,
    getDeviceName(requestHeaders.get('user-agent') ?? '')
  )
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_COOKIE_MAX_AGE_S,
    // Many run the app over plain HTTP at home, where a secure cookie is dropped
    secure: requestHeaders.get('x-forwarded-proto')?.startsWith('https'),
  })
}

export const endSession = async () => {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (token) {
    deleteSession(token)
  }
  cookieStore.delete(SESSION_COOKIE)
}

export const getDevices = async (userId: number) =>
  getUserDevices(userId, (await getToken()) ?? '')

export const endOtherSessions = async (userId: number) =>
  deleteOtherSessions(userId, (await getToken()) ?? '')
