const pad = (value: number) => String(value).padStart(2, '0')

/** For example 12:03 or 1:02:03. */
export const formatClock = (totalSeconds: number) => {
  const seconds = Math.round(totalSeconds)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const rest = pad(seconds % 60)
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`
}
