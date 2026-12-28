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

export const getCurrentUser = cache(async () => {
  const token = await getToken()
  return token ? getSessionUser(token) : null
})

export const requireUser = async () => {
  const user = await getCurrentUser()
  if (!user) {
    redirect(hasUsers() ? ROUTES.login : ROUTES.setup)
  }
  return user
}

export const requireAdmin = async () => {
  const user = await requireUser()
  if (user.role !== 'admin') {
    redirect(ROUTES.settings)
  }
  return user
}

/** Returns the name of the device. */
export const startSession = async (userId: number) => {
  const requestHeaders = await headers()
  const deviceName = getDeviceName(requestHeaders.get('user-agent') ?? '')
  const token = createSession(userId, deviceName)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_COOKIE_MAX_AGE_S,
    // Many run the app over plain HTTP at home, where a secure cookie is dropped
    secure: requestHeaders.get('x-forwarded-proto')?.startsWith('https'),
  })
  return deviceName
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
