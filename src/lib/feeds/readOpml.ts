import { OPML_MAX_BYTES, OPML_MAX_FEEDS } from '@/constants/feeds'
import { parseOpml } from '@/lib/feeds/parseOpml'
import type { OpmlFeed } from '@/types/feeds'

type OpmlProblem = 'fileTooLarge' | 'notOpml' | 'fileEmpty' | 'tooManyFeeds'

/** Returns the feeds, or what is wrong with the file. */
export const readOpml = async (
  file: Blob
): Promise<OpmlFeed[] | OpmlProblem> => {
  if (file.size > OPML_MAX_BYTES) {
    return 'fileTooLarge'
  }
  const feeds = parseOpml(await file.text())
  if (!feeds) {
    return 'notOpml'
  }
  if (feeds.length === 0) {
    return 'fileEmpty'
  }
  return feeds.length > OPML_MAX_FEEDS ? 'tooManyFeeds' : feeds
}
