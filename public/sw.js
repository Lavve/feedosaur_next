// Only shows notifications. It must never keep pages, or an update of the app
// could show old ones.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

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
