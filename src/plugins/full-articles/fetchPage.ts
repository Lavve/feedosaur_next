import { decodeBody } from '@/lib/feeds/decodeBody'
import { FeedError } from '@/lib/feeds/errors'
import { requestUrl } from '@/lib/feeds/request'
import { PAGE_MAX_BYTES } from '@/plugins/full-articles/constants'

const META_CHARSET = /<meta\b[^>]*charset=["']?[^"'\s/>]+/i
const START_LENGTH = 2048

/** Many pages give the encoding in the page and not in the header. */
const getContentType = (header: string | null, body: Buffer) =>
  header?.includes('charset=')
    ? header
    : (META_CHARSET.exec(
        body.subarray(0, START_LENGTH).toString('latin1')
      )?.[0] ?? header)

export const fetchPage = async (address: string) => {
  const answer = await requestUrl(address, { maxBytes: PAGE_MAX_BYTES })
  if (!answer) {
    throw new FeedError('unknown', 'The page could not be fetched')
  }
  const header = answer.headers.get('content-type')
  if (header && !/html/i.test(header)) {
    throw new FeedError('not_a_page', `This is ${header} and not a page`)
  }
  return {
    html: decodeBody(answer.body, getContentType(header, answer.body)),
    url: answer.url.href,
  }
}
