import { DELIVERY_BATCH_SIZE } from '@/constants/notifications'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import {
  getDueDeliveries,
  saveNotSent,
  saveSent,
} from '@/lib/db/notificationDeliveries'
import {
  hasDueArticles,
  hasDueFailures,
  hasMatches,
  notifyAboutArticles,
  notifyAboutFailures,
  notifyAboutMatches,
} from '@/lib/db/notificationQueue'
import { toFeedError } from '@/lib/feeds/errors'
import { sendMessage } from '@/lib/notifications/sendMessage'

export const createNotifications = () => {
  if (hasMatches()) {
    transaction(notifyAboutMatches)
  }
  if (hasDueArticles()) {
    transaction(notifyAboutArticles)
  }
  if (hasDueFailures()) {
    transaction(notifyAboutFailures)
  }
}

export const sendNotifications = async (signal: AbortSignal) => {
  for (const delivery of getDueDeliveries(DELIVERY_BATCH_SIZE)) {
    if (signal.aborted || !isFeatureOn('notifications')) {
      return
    }
    try {
      await sendMessage(delivery, delivery.message)
      transaction(() => saveSent(delivery))
    } catch (cause) {
      const error = toFeedError(cause)
      transaction(() => saveNotSent(delivery, error))
      // The address is a secret, so it is not written to the log
      console.warn(
        `Notification to target ${delivery.targetId} was not sent: ${error.message}`
      )
    }
  }
}
