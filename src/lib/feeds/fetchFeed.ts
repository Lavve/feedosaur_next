import { fetch, type Response } from 'undici'
import {
  FETCH_MAX_BYTES,
  FETCH_MAX_REDIRECTS,
  FETCH_TIMEOUT_MS,
} from '@/constants/feeds'
import { createHttpError, FeedError, toFeedError } from '@/lib/feeds/errors'
import { assertAllowedUrl, feedAgent } from '@/lib/feeds/network'
import type { FetchResult } from '@/types/feeds'

const REDIRECTS = [301, 302, 303, 307, 308]
const PERMANENT_REDIRECTS = [301, 308]

const USER_AGENT = 'Mozilla/5.0 (compatible; Feedosaur/0.1; RSS reader)'

/**
 * Not a list of feed formats: some firewalls turn away requests that have one,
 * and sites give the feed anyway.
 */
const ACCEPT = '*/*'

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

const readBody = async (response: Response) => {
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength
    if (size > FETCH_MAX_BYTES) {
      throw new FeedError('too_large', 'The feed is too large')
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

const createDecoder = (label: string | undefined) => {
  try {
    return new TextDecoder(label)
  } catch {
    return new TextDecoder()
  }
}

/** The encoding is given by a byte order mark, the header or the XML itself. */
const decodeBody = (body: Buffer, contentType: string) => {
  const start = body.subarray(0, 200).toString('latin1')
  const bom = [
    ['\u00ef\u00bb\u00bf', 'utf-8'],
    ['\u00ff\u00fe', 'utf-16le'],
    ['\u00fe\u00ff', 'utf-16be'],
  ].find(([mark]) => start.startsWith(mark))?.[1]
  const fromHeader = /charset=["']?([^"';\s]+)/i.exec(contentType)?.[1]
  const fromXml = /<\?xml[^>]*encoding=["']([^"']+)/i.exec(start)?.[1]
  return createDecoder(bom ?? fromHeader ?? fromXml).decode(body)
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

export const fetchFeed = async (
  feedUrl: string,
  validators: { etag: string | null; lastModified: string | null }
): Promise<FetchResult> => {
  const signal = AbortSignal.timeout(FETCH_TIMEOUT_MS)
  if (!URL.canParse(feedUrl)) {
    throw new FeedError('invalid_url', 'The address is not valid')
  }
  const start = splitCredentials(new URL(feedUrl))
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
    }
    if (validators.etag) {
      headers['if-none-match'] = validators.etag
    }
    if (validators.lastModified) {
      headers['if-modified-since'] = validators.lastModified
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
      return { status: 'unchanged' }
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
      status: 'fetched',
      body: decodeBody(
        await readBody(response),
        response.headers.get('content-type') ?? ''
      ),
      finalUrl: url.href,
      // Keeps the password, and an address that only moved for now
      feedUrl: isPermanent && !start.authorization ? url.href : feedUrl,
      etag: response.headers.get('etag'),
      lastModified: response.headers.get('last-modified'),
    }
  }
  throw new FeedError('redirects', 'The site redirects too many times')
}
