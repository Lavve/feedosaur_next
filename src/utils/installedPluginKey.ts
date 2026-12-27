const PREFIX = 'installed-'

export const getInstalledKey = (id: number) => PREFIX + id

export const toInstalledId = (key: string) =>
  key.startsWith(PREFIX) ? Number(key.slice(PREFIX.length)) : null
