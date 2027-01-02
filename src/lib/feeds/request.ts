import { fetch, type Response } from 'undici'
import { APP_NAME } from '@/constants/app'
import { FETCH_MAX_REDIRECTS, FETCH_TIMEOUT_MS } from '@/constants/feeds'
import { APP_VERSION } from '@/constants/version'
import { createHttpError, FeedError, toFeedError } from '@/lib/feeds/errors'
import { assertAllowedUrl, feedAgent } from '@/lib/feeds/network'

const REDIRECTS = [301, 302, 303, 307, 308]
const PERMANENT_REDIRECTS = [301, 308]

const USER_AGENT = `Mozilla/5.0 (compatible; ${APP_NAME}/${APP_VERSION}; RSS reader)`

/**
 * Not a list of feed formats: some firewalls turn away requests that have one,
 * and sites give the feed anyway.
 */
const ACCEPT = '*/*'

type Options = {
  maxBytes: number
  headers?: Record<string, string>
}

type Answer = {
  body: Buffer
  headers: Response['headers']
  url: URL
  isPermanent: boolean
  usedPassword: boolean
}

const getRetryAfter = (response: Response) => {
  const value = response.headers.get('retry-after')
  if (!value) {
    return null
  }
  const seconds = Number(value)
  const waitMs = Number.isNaN(seconds)
    ? Date.parse(value) - Date.now()
    : seconds * 1000
  return waitMs > 0 ? waitMs : null
}

/** fetch refuses addresses such as https://user:password@example.com/feed */
const splitCredentials = (url: URL) => {
  if (!url.username && !url.password) {
    return { url, authorization: null }
  }
  const credentials = `${decodeURIComponent(url.username)}:${decodeURIComponent(url.password)}`
  const clean = new URL(url)
  clean.username = ''
  clean.password = ''
  return {
    url: clean,
    authorization: `Basic ${Buffer.from(credentials).toString('base64')}`,
  }
}

const readBody = async (response: Response, maxBytes: number) => {
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength
    if (size > maxBytes) {
      throw new FeedError('too_large', 'The feed is too large')
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

/** Sites send programs that they do not want to addresses such as 127.0.0.1. */
const assertAllowedRedirect = (url: URL) => {
  try {
    assertAllowedUrl(url)
  } catch (cause) {
    if (toFeedError(cause).code === 'blocked_address') {
      throw new FeedError(
        'turned_away',
        `The site redirects to a private address, ${url.host}`
      )
    }
    throw cause
  }
}

/**
 * Sends to an address that a user has entered. Never returns what the site
 * answers, and never follows a redirect.
 */
export const sendBody = async (
  address: string,
  body: string | Uint8Array,
  headers: Record<string, string>,
  timeoutMs: number
) => {
  if (!URL.canParse(address)) {
    throw new FeedError('invalid_url', 'The address is not valid')
  }
  const { url, authorization } = splitCredentials(new URL(address))
  assertAllowedUrl(url)
  const response = await fetch(url, {
    method: 'POST',
    dispatcher: feedAgent,
    redirect: 'manual',
    headers: {
      'user-agent': USER_AGENT,
      ...(authorization && { authorization }),
      ...headers,
    },
    body,
    signal: AbortSignal.timeout(timeoutMs),
  })
  await response.body?.cancel()
  if (!response.ok) {
    throw createHttpError(response.status, getRetryAfter(response))
  }
}

export const sendJson = (address: string, body: unknown, timeoutMs: number) =>
  sendBody(
    address,
    JSON.stringify(body),
    { 'content-type': 'application/json' },
    timeoutMs
  )

type Question = {
  headers: Record<string, string>
  /** Without it, it is a GET. */
  body?: unknown
  maxBytes: number
  timeoutMs: number
}

/**
 * Returns the answer also when it is an error, since it says what is wrong.
 * Never follows a redirect: the headers have a key, which must stay with the
 * service.
 */
export const askService = async (
  address: string,
  { headers, body, maxBytes, timeoutMs }: Question
) => {
  const url = new URL(address)
  assertAllowedUrl(url)
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    dispatcher: feedAgent,
    redirect: 'manual',
    headers: {
      'user-agent': USER_AGENT,
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? null : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  })
  const answer = await readBody(response, maxBytes)
  return { status: response.status, text: answer.toString('utf8') }
}

/**
 * Everything that is fetched from other sites goes through here, so that the
 * server never opens an address that is not allowed. Returns null when nothing
 * has changed since the last time.
 */
export const requestUrl = async (
  address: string,
  { maxBytes, headers: extraHeaders }: Options
): Promise<Answer | null> => {
  const signal = AbortSignal.timeout(FETCH_TIMEOUT_MS)
  if (!URL.canParse(address)) {
    throw new FeedError('invalid_url', 'The address is not valid')
  }
  const start = splitCredentials(new URL(address))
  let { url } = start
  let isPermanent = true

  for (let hop = 0; hop <= FETCH_MAX_REDIRECTS; hop++) {
    if (hop === 0) {
      assertAllowedUrl(url)
    } else {
      assertAllowedRedirect(url)
    }
    const headers: Record<string, string> = {
      'user-agent': USER_AGENT,
      accept: ACCEPT,
      ...extraHeaders,
    }
    // The password must not follow a redirect to another site
    if (start.authorization && url.origin === start.url.origin) {
      headers.authorization = start.authorization
    }

    const response = await fetch(url, {
      dispatcher: feedAgent,
      redirect: 'manual',
      headers,
      signal,
    })
    if (response.status === 304) {
      return null
    }
    const location = response.headers.get('location')
    if (REDIRECTS.includes(response.status) && location) {
      await response.body?.cancel()
      if (!URL.canParse(location, url)) {
        throw new FeedError(
          'invalid_url',
          'The site redirects to a bad address'
        )
      }
      url = new URL(location, url)
      isPermanent &&= PERMANENT_REDIRECTS.includes(response.status)
      continue
    }
    if (!response.ok) {
      await response.body?.cancel()
      throw createHttpError(response.status, getRetryAfter(response))
    }
    return {
      body: await readBody(response, maxBytes),
      headers: response.headers,
      url,
      isPermanent,
      usedPassword: start.authorization !== null,
    }
  }
  throw new FeedError('redirects', 'The site redirects too many times')
}
