const VERSION = /^v?(\d+)\.(\d+)\.(\d+)$/

const toParts = (version: string) =>
  VERSION.exec(version)?.slice(1).map(Number) ?? null

export const isNewerVersion = (candidate: string, current: string) => {
  const from = toParts(current)
  const to = toParts(candidate)
  if (!from || !to) {
    return false
  }
  const index = to.findIndex((part, i) => part !== from[i])
  return index !== -1 && to[index] > from[index]
}
