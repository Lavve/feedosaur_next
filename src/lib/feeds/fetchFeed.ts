import { FETCH_MAX_BYTES } from '@/constants/feeds'
import { decodeBody } from '@/lib/feeds/decodeBody'
import { requestUrl } from '@/lib/feeds/request'
import type { FetchResult } from '@/types/feeds'

export const fetchFeed = async (
  feedUrl: string,
  { etag, lastModified }: { etag: string | null; lastModified: string | null }
): Promise<FetchResult> => {
  const answer = await requestUrl(feedUrl, {
    maxBytes: FETCH_MAX_BYTES,
    headers: {
      ...(etag && { 'if-none-match': etag }),
      ...(lastModified && { 'if-modified-since': lastModified }),
    },
  })
  if (!answer) {
    return { status: 'unchanged' }
  }
  const { body, headers, url, isPermanent, usedPassword } = answer
  return {
    status: 'fetched',
    body: decodeBody(body, headers.get('content-type')),
    finalUrl: url.href,
    // Keeps the password, and an address that only moved for now
    feedUrl: isPermanent && !usedPassword ? url.href : feedUrl,
    etag: headers.get('etag'),
    lastModified: headers.get('last-modified'),
  }
}
