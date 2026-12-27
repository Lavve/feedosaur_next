import { useFormatter, useLocale, useTranslations } from 'next-intl'
import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/constants/time'
import { getDateFormat } from '@/utils/dateFormat'

export const useTimeText = () => {
  const t = useTranslations('time')
  const locale = useLocale()
  const format = useFormatter()

  const formatAge = (time: number, now: number) => {
    const age = Math.max(0, now - time)
    if (age < MINUTE_MS) {
      return t('now')
    }
    if (age < HOUR_MS) {
      return t('minutesShort', { count: Math.floor(age / MINUTE_MS) })
    }
    if (age < DAY_MS) {
      return t('hoursShort', { count: Math.floor(age / HOUR_MS) })
    }
    return age < 7 * DAY_MS
      ? t('daysShort', { count: Math.floor(age / DAY_MS) })
      : getDateFormat(locale).format(time)
  }

  const formatDuration = (duration: number) => {
    if (duration < HOUR_MS) {
      return t('lessThanHour')
    }
    if (duration < DAY_MS) {
      return t('hours', { count: Math.floor(duration / HOUR_MS) })
    }
    const days = Math.floor(duration / DAY_MS)
    return days < 60
      ? t('days', { count: days })
      : t('months', { count: Math.floor(days / 30) })
  }

  const formatInterval = (minutes: number) =>
    minutes < 60
      ? t('everyMinutes', { count: minutes })
      : t('everyHours', { count: minutes / 60 })

  const formatTimeSince = (time: number, now: number) =>
    format.relativeTime(time, now)

  const formatDate = (time: number) => getDateFormat(locale).format(time)

  return {
    formatAge,
    formatDate,
    formatDuration,
    formatInterval,
    formatTimeSince,
  }
}
