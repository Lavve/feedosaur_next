import { SERVICE_WORKER } from '@/constants/offline'
import type { PushSupport } from '@/types/push'
import { joinPushAddress } from '@/utils/pushAddress'

const RETRY_WAITS_MS = [1000, 3000]

/** An iPad says that it is a Mac. */
const isAppleMobile = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

export const getPushSupport = (): PushSupport => {
  if (!window.isSecureContext) {
    return 'needsHttps'
  }
  if ('serviceWorker' in navigator && 'PushManager' in window) {
    return 'yes'
  }
  return isAppleMobile() ? 'needsInstall' : 'no'
}

/**
 * The first time, the browser may say no because it has not yet connected to
 * its own push service.
 */
const subscribe = async (
  pushManager: PushManager,
  publicKey: string,
  attempt = 0
): Promise<PushSubscription> => {
  try {
    return await pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: publicKey,
    })
  } catch (error) {
    const waitMs = RETRY_WAITS_MS.at(attempt)
    const isTemporary =
      error instanceof DOMException && error.name === 'AbortError'
    if (waitMs === undefined || !isTemporary) {
      throw error
    }
    await new Promise(resolve => setTimeout(resolve, waitMs))
    return subscribe(pushManager, publicKey, attempt + 1)
  }
}

/**
 * Asks the user, and returns the address of this browser, or null if the answer
 * is no. Must be called at once after a click, or Safari does not ask.
 */
export const getDeviceAddress = async (publicKey: string) => {
  if ((await Notification.requestPermission()) !== 'granted') {
    return null
  }
  await navigator.serviceWorker.register(SERVICE_WORKER)
  const { pushManager } = await navigator.serviceWorker.ready
  // An old one may be for the key of another server, or be used up
  await (await pushManager.getSubscription())?.unsubscribe()
  const subscription = await subscribe(pushManager, publicKey)
  const { endpoint, keys } = subscription.toJSON()
  return joinPushAddress({
    endpoint: endpoint ?? '',
    p256dh: keys?.p256dh ?? '',
    auth: keys?.auth ?? '',
  })
}
