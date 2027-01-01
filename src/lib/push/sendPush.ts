import { DELIVERY_TIMEOUT_MS, DEVICE_GONE } from '@/constants/notifications'
import { DAY_MS } from '@/constants/time'
import { getPushKeys } from '@/lib/db/pushKeys'
import { FeedError, toFeedError } from '@/lib/feeds/errors'
import { sendBody } from '@/lib/feeds/request'
import { createPushAuthorization } from '@/lib/push/createPushAuthorization'
import { encryptPush } from '@/lib/push/encryptPush'
import type { NotificationMessage } from '@/types/notifications'
import { splitPushAddress } from '@/utils/pushAddress'

/** A phone that is off gets the message if it is on again within a day. */
const KEPT_S = DAY_MS / 1000

/** The push services take 4 kB, and the text needs most of it. */
const MAX_LINK_LENGTH = 1000

export const sendPush = async (
  address: string,
  { title, body, link }: NotificationMessage
) => {
  const device = splitPushAddress(address)
  if (!device) {
    throw new FeedError('invalid_url', 'The address is not valid')
  }
  const url = link.length <= MAX_LINK_LENGTH ? link : undefined
  try {
    await sendBody(
      device.endpoint,
      encryptPush(JSON.stringify({ title, body, url }), device),
      {
        'content-type': 'application/octet-stream',
        'content-encoding': 'aes128gcm',
        ttl: String(KEPT_S),
        authorization: createPushAuthorization(device.endpoint, getPushKeys()),
      },
      DELIVERY_TIMEOUT_MS
    )
  } catch (cause) {
    const { code } = toFeedError(cause)
    throw code === 'http_404' || code === 'http_410'
      ? new FeedError(DEVICE_GONE, 'The browser no longer takes notifications')
      : cause
  }
}
