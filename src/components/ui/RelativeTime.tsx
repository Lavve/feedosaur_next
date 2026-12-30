'use client'

import { useClockText } from '@/hooks/useClockText'
import { useTimeText } from '@/hooks/useTimeText'
import { useTimeSettings } from '@/providers/TimeProvider'
import type { RelativeTimeProps } from '@/types/components'

const RelativeTime = ({ time, isLong = false }: RelativeTimeProps) => {
  const { timeStyle, loadedAt } = useTimeSettings()
  const { formatAge, formatTimeSince, formatClockTime, formatDateAndTime } =
    useTimeText()
  const formatRelative: typeof formatAge = isLong ? formatTimeSince : formatAge
  const relative = useClockText(now => formatRelative(time, now))
  const absolute = useClockText(now => formatClockTime(time, now))
  const dateAndTime = useClockText(() => formatDateAndTime(time))
  const isAbsolute = timeStyle === 'absolute'
  const text = isAbsolute ? absolute : relative

  return (
    <time
      dateTime={new Date(time).toISOString()}
      title={(isAbsolute ? relative : dateAndTime) ?? undefined}
      style={{
        visibility: isAbsolute && text === null ? 'hidden' : undefined,
      }}
    >
      {text ?? (isAbsolute ? '00:00' : formatRelative(time, loadedAt, 'UTC'))}
    </time>
  )
}

export default RelativeTime
