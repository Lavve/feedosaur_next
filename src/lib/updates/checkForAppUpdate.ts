import {
  LATEST_RELEASE_API_URL,
  LATEST_RELEASE_MAX_BYTES,
} from '@/constants/updates'
import { saveUpdateCheck } from '@/lib/db/appUpdates'
import { requestUrl } from '@/lib/feeds/request'
import type { LatestRelease } from '@/types/updates'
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

export const checkForAppUpdate = async () => {
  try {
    saveUpdateCheck(await fetchLatestRelease())
    return true
  } catch (error) {
    saveUpdateCheck(null)
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`No answer about a new version of the app: ${reason}`)
    return false
  }
}
