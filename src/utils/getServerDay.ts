/**
 * The date of the server's own clock, which TZ can change. Given as the start
 * of that date in UTC, so that every day is equally long and follows the last.
 */
export const getServerDay = (time: number) => {
  const date = new Date(time)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}
