import type { NextRequest } from 'next/server'
import { getCurrentUser } from '@/lib/auth/session'
import type { User } from '@/types/auth'

type Context<P> = { params: Promise<P> }

type Handler<P> = (
  request: NextRequest,
  user: User,
  params: P
) => Response | Promise<Response>

export const badRequest = () =>
  Response.json({ error: 'Bad request' }, { status: 400 })

export const forbidden = () =>
  Response.json({ error: 'Forbidden' }, { status: 403 })

export const notFound = () =>
  Response.json({ error: 'Not found' }, { status: 404 })

/**
 * Changes must be sent as JSON. A form on another site cannot do that, so it
 * cannot act in the user's name.
 */
const isAllowedType = (request: NextRequest) =>
  request.method === 'GET' ||
  request.headers.get('content-type')?.startsWith('application/json')

export const withUser =
  <P = Record<string, never>>(handler: Handler<P>) =>
  async (request: NextRequest, { params }: Context<P>) => {
    const user = await getCurrentUser()
    if (!user) {
      return Response.json({ error: 'Not signed in' }, { status: 401 })
    }
    if (!isAllowedType(request)) {
      return badRequest()
    }
    return handler(request, user, await params)
  }

/** Returns null when the body is not a JSON object. */
export const readJson = async (
  request: NextRequest
): Promise<Record<string, unknown> | null> => {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}
