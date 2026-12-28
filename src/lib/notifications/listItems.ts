import type { Locale } from '@/i18n/locales'
import { getSentTexts } from '@/lib/notifications/texts'
import { fillTemplate } from '@/utils/template'

export const listItems = <T>(
  items: T[],
  shownCount: number,
  locale: Locale,
  toLine: (item: T) => string
) => {
  const lines = items.slice(0, shownCount).map(toLine)
  const hiddenCount = items.length - lines.length
  if (hiddenCount > 0) {
    lines.push(
      fillTemplate(getSentTexts(locale).more, { count: String(hiddenCount) })
    )
  }
  return lines.join('\n')
}
