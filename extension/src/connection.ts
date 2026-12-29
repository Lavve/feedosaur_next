export type Connection = { server: string; key: string; userName: string }

const NAME = 'connection'

export const getConnection = async () =>
  (await chrome.storage.local.get<{ connection?: Connection }>(NAME))
    .connection ?? null

export const saveConnection = (connection: Connection) =>
  chrome.storage.local.set({ [NAME]: connection })

export const removeConnection = () => chrome.storage.local.remove(NAME)

/** Without the port, which not all browsers accept here. */
const getServerAccess = (server: string) => ({
  origins: [`*://${new URL(server).hostname}/*`],
})

export const requestAccess = (server: string) =>
  chrome.permissions.request(getServerAccess(server)).catch(() => false)

export const removeAccess = (server: string) =>
  chrome.permissions.remove(getServerAccess(server)).catch(() => false)
