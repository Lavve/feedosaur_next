/** What a browser gives when it agrees to notifications. */
export type PushAddress = {
  endpoint: string
  /** The public key of the browser. */
  p256dh: string
  auth: string
}

/** In base64url. */
export type PushKeys = { publicKey: string; privateKey: string }

export type PushSupport = 'yes' | 'needsHttps' | 'needsInstall' | 'no'
