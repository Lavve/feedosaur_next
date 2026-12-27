import {
  LATEST_RELEASE_API_URL,
  LATEST_RELEASE_MAX_BYTES,
} from '@/constants/updates'
import { isUpdateCheckDue, saveUpdateCheck } from '@/lib/db/appUpdates'
import { requestUrl } from '@/lib/feeds/request'

const fetchLatestVersion = async () => {
  const answer = await requestUrl(LATEST_RELEASE_API_URL, {
    maxBytes: LATEST_RELEASE_MAX_BYTES,
  })
  const { tag_name } = JSON.parse(answer?.body.toString('utf8') ?? '{}')
  return typeof tag_name === 'string' ? tag_name.replace(/^v/, '') : null
}

export const checkForAppUpdate = async () => {
  if (!isUpdateCheckDue()) {
    return
  }
  try {
    saveUpdateCheck(await fetchLatestVersion())
  } catch (error) {
    saveUpdateCheck(null)
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`No answer about a new version of the app: ${reason}`)
  }
}
