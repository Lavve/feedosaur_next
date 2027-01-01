/** Also written in public/sw.js and public/offline.js, which cannot import. */
export const OFFLINE_CACHE = 'offline'
export const OFFLINE_DATA = '/offline-data.json'

export const OFFLINE_FILES = ['/offline.html', '/offline.js']
export const SERVICE_WORKER = '/sw.js'

export const MAX_OFFLINE_ARTICLES = 200

/** Several articles are often saved in a row. */
export const OFFLINE_SYNC_DELAY_MS = 2000
