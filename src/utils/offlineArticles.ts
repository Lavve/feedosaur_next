import {
  OFFLINE_CACHE,
  OFFLINE_DATA,
  OFFLINE_FILES,
  SERVICE_WORKER,
} from '@/constants/offline'
import { fetchOfflineChanges } from '@/lib/api/client'
import type { OfflineData, OfflineSupport } from '@/types/offline'

export const getOfflineSupport = (): OfflineSupport => {
  if (!window.isSecureContext) {
    return 'needsHttps'
  }
  return 'serviceWorker' in navigator && 'caches' in window ? 'yes' : 'no'
}

/** It is on for as long as there is a place for the articles. */
export const isOfflineOn = async () =>
  getOfflineSupport() === 'yes' && (await caches.has(OFFLINE_CACHE))

export const removeOffline = async () => {
  if (getOfflineSupport() === 'yes') {
    await caches.delete(OFFLINE_CACHE)
  }
}

const readData = async (): Promise<OfflineData | null> => {
  const stored = await caches.match(OFFLINE_DATA, { cacheName: OFFLINE_CACHE })
  return stored ? stored.json() : null
}

const sync = async (isStarting: boolean) => {
  const old = await readData()
  const { ids, articles, ...rest } = await fetchOfflineChanges(
    Object.fromEntries(
      old?.articles.map(({ id, version }) => [id, version]) ?? []
    )
  )
  if (old && old.userId !== rest.userId) {
    await removeOffline()
    return 0
  }
  const byId = new Map(
    [...(old?.articles ?? []), ...articles].map(item => [item.id, item])
  )
  const data: OfflineData = {
    ...rest,
    articles: ids.flatMap(id => byId.get(id) ?? []),
  }
  await navigator.serviceWorker.register(SERVICE_WORKER)
  // It can have been turned off while the server answered
  if (!isStarting && !(await isOfflineOn())) {
    return 0
  }
  const cache = await caches.open(OFFLINE_CACHE)
  await cache.put(OFFLINE_DATA, Response.json(data))
  await cache.addAll(
    OFFLINE_FILES.map(file => new Request(file, { cache: 'reload' }))
  )
  return data.articles.length
}

/** One at a time, since each of them starts from what the last one kept. */
let last: Promise<unknown> = Promise.resolve()

const queue = <T>(action: () => Promise<T>) => {
  const next = last.then(action, action)
  last = next.catch(() => undefined)
  return next
}

export const turnOnOffline = () =>
  queue(async () => {
    try {
      return await sync(true)
    } catch (error) {
      await removeOffline()
      throw error
    }
  })

export const syncOffline = () =>
  queue(async () => {
    if (await isOfflineOn()) {
      await sync(false)
    }
  })
