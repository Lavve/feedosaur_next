import {
  LATEST_RELEASE_API_URL,
  LATEST_RELEASE_MAX_BYTES,
} from '@/constants/updates'
import { saveUpdateCheck, saveUpdateCheckFailure } from '@/lib/db/appUpdates'
import { toFeedError } from '@/lib/feeds/errors'
import { requestUrl } from '@/lib/feeds/request'
import type { LatestRelease, UpdateCheckFailure } from '@/types/updates'
import { parseReleaseNotes } from '@/utils/releaseNotes'

const fetchLatestRelease = async (): Promise<LatestRelease> => {
  const answer = await requestUrl(LATEST_RELEASE_API_URL, {
    maxBytes: LATEST_RELEASE_MAX_BYTES,
  })
  const { tag_name, body } = JSON.parse(answer?.body.toString('utf8') ?? '{}')
  if (typeof tag_name !== 'string') {
    throw new Error('The answer has no version')
  }
  return {
    version: tag_name.replace(/^v/, ''),
    notes: parseReleaseNotes(String(body ?? '')),
  }
}

const NO_CONTACT = ['dns', 'connection', 'timeout', 'tls']
const TOO_MANY = ['http_403', 'http_429']

const getFailure = (error: unknown): UpdateCheckFailure => {
  const { code } = toFeedError(error)
  if (NO_CONTACT.includes(code)) {
    return 'noContact'
  }
  return TOO_MANY.includes(code) ? 'tooMany' : 'failed'
}

export const checkForAppUpdate =
  async (): Promise<UpdateCheckFailure | null> => {
    try {
      saveUpdateCheck(await fetchLatestRelease())
      return null
    } catch (error) {
      const failure = getFailure(error)
      saveUpdateCheckFailure(failure)
      console.warn(
        `No answer about a new version of the app: ${toFeedError(error).code}`,
        error
      )
      return failure
    }
  }
