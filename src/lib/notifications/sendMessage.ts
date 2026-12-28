import { DELIVERY_TIMEOUT_MS } from '@/constants/notifications'
import { sendJson } from '@/lib/feeds/request'
import { createRequest } from '@/lib/notifications/createRequest'
import type { NotificationMessage, TargetKind } from '@/types/notifications'

export const sendMessage = (
  { kind, url }: { kind: TargetKind; url: string },
  message: NotificationMessage
) => {
  const request = createRequest(kind, url, message)
  return sendJson(request.url, request.body, DELIVERY_TIMEOUT_MS)
}
