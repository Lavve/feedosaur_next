import type { NextRequest } from 'next/server'
import { ApiFailure } from '@/lib/api/ApiFailure'
import { apiError } from '@/lib/api/apiError'
import { registerApiRequest } from '@/lib/api/requestLimiter'
import { getApiCaller } from '@/lib/db/apiKeys'
import type { ApiCaller } from '@/types/apiKeys'

type Context<P> = { params: Promise<P> }

type Handler<P> = (
  request: NextRequest,
  caller: ApiCaller,
  params: P
) => Response | Promise<Response>

const READING = ['GET', 'HEAD']

const getKey = (request: NextRequest) =>
  /^Bearer +(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1]

/** For the public API. It never looks at the cookie, so no site can use it. */
export const withApiKey =
  <P = Record<string, never>>(handler: Handler<P>) =>
  async (request: NextRequest, { params }: Context<P>) => {
    try {
      const key = getKey(request)
      const caller = key ? getApiCaller(key) : null
      if (!caller) {
        return apiError('unauthorized', {
          headers: { 'www-authenticate': 'Bearer' },
        })
      }
      const wait = registerApiRequest(caller.key.id)
      if (wait > 0) {
        return apiError('too_many_requests', {
          headers: { 'retry-after': String(wait) },
        })
      }
      if (caller.key.access === 'read' && !READING.includes(request.method)) {
        return apiError('read_only_key')
      }
      const response = await handler(request, caller, await params)
      response.headers.set('cache-control', 'no-store')
      return response
    } catch (error) {
      if (error instanceof ApiFailure) {
        return apiError(error.code, { message: error.message })
      }
      console.error('The API failed', error)
      return apiError('internal_error')
    }
  }
