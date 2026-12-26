const PREFIX = 'installed-'

/** What a plugin from another repository is called where data is saved. */
export const getInstalledKey = (id: number) => PREFIX + id

export const toInstalledId = (key: string) =>
  key.startsWith(PREFIX) ? Number(key.slice(PREFIX.length)) : null
