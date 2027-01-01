// Shows notifications, and public/offline.html when the server cannot be
// reached. It must never keep the pages of the app, or an update could show old
// ones.

const OFFLINE_CACHE = 'offline'
const OFFLINE_PAGE = '/offline.html'
const OFFLINE_SCRIPT = '/offline.js'

/** From a proxy in front of the app, while the app itself is away. */
const AWAY = [502, 503, 504]

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

// Only there if the user wants to read saved articles offline
const findKept = address =>
  caches.match(address, { cacheName: OFFLINE_CACHE })

const openPage = async request => {
  try {
    const response = await fetch(request)
    return AWAY.includes(response.status)
      ? ((await findKept(OFFLINE_PAGE)) ?? response)
      : response
  } catch (error) {
    const page = await findKept(OFFLINE_PAGE)
    if (page) {
      return page
    }
    throw error
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  const { origin, pathname } = new URL(request.url)
  if (request.mode === 'navigate' && request.method === 'GET') {
    event.respondWith(openPage(request))
  } else if (origin === self.location.origin && pathname === OFFLINE_SCRIPT) {
    event.respondWith(
      request.cache === 'reload'
        ? fetch(request)
        : findKept(OFFLINE_SCRIPT).then(script => script ?? fetch(request))
    )
  }
})

self.addEventListener('push', event => {
  const { title, body, url } = event.data?.json() ?? {}
  event.waitUntil(
    self.registration.showNotification(title || 'Feedosaur', {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/monochrome-512.png',
      data: { url },
    })
  )
})

const open = async address => {
  const url = new URL(address || '/', self.location.origin)
  if (url.origin === self.location.origin) {
    const [page] = await self.clients.matchAll({ type: 'window' })
    if (page) {
      await page.focus()
      return page.navigate(url.href)
    }
  }
  return self.clients.openWindow(url.href)
}

self.addEventListener('notificationclick', event => {
  event.notification.close()
  event.waitUntil(open(event.notification.data?.url))
})
