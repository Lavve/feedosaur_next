import { useClockText } from '@/hooks/useClockText'
import { useTimeText } from '@/hooks/useTimeText'

/** The day on the device. The server only knows the day in UTC. */
export const useLocalDate = (time: number) => {
  const { formatDate } = useTimeText()
  const localDate = useClockText(() => formatDate(time))

  return localDate ?? formatDate(time, 'UTC')
}
