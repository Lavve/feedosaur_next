import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import {
  LOGIN_CHALLENGE_COOKIE,
  LOGIN_CHALLENGE_LIFETIME_MS,
  SESSION_COOKIE,
  SESSION_COOKIE_MAX_AGE_S,
} from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { hashToken } from '@/lib/auth/token'
import {
  createLoginChallenge,
  deleteLoginChallenges,
  getLoginChallengeUser,
} from '@/lib/db/loginChallenges'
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

const setCookie = async (name: string, value: string, maxAge: number) => {
  const protocol = (await headers()).get('x-forwarded-proto')
  const cookieStore = await cookies()
  cookieStore.set(name, value, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge,
    // Many run the app over plain HTTP at home, where a secure cookie is dropped
    secure: protocol?.startsWith('https'),
  })
}

/** Returns the name of the device. */
export const startSession = async (userId: number) => {
  const deviceName = getDeviceName((await headers()).get('user-agent') ?? '')
  const token = createSession(userId, deviceName)
  await setCookie(SESSION_COOKIE, token, SESSION_COOKIE_MAX_AGE_S)
  return deviceName
}

/** Remembers that the password was right, until the user has given the code. */
export const startLoginChallenge = (userId: number) =>
  setCookie(
    LOGIN_CHALLENGE_COOKIE,
    createLoginChallenge(userId),
    LOGIN_CHALLENGE_LIFETIME_MS / 1000
  )

export const getChallengedUser = async () => {
  const token = (await cookies()).get(LOGIN_CHALLENGE_COOKIE)?.value
  return token ? getLoginChallengeUser(token) : null
}

export const endLoginChallenge = async (userId: number) => {
  deleteLoginChallenges(userId)
  ;(await cookies()).delete(LOGIN_CHALLENGE_COOKIE)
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

export const getSessionHash = async () => hashToken((await getToken()) ?? '')

export const endOtherSessions = async (userId: number) =>
  deleteOtherSessions(userId, (await getToken()) ?? '')
