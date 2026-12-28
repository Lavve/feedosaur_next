import { ROUTES } from '@/constants/routes'
import { FORMATS } from '@/lib/notifications/formats'
import { formatSentSize, getSentTexts } from '@/lib/notifications/texts'
import type { Describe, ProblemDetails } from '@/types/notifications'
import { fillTemplate } from '@/utils/template'

export const describeProblem: Describe<ProblemDetails> = (
  { problem },
  { kind, locale }
) => {
  const { clean } = FORMATS[kind]
  const text = getSentTexts(locale).problems[problem.code]
  const getText = () => {
    switch (problem.code) {
      case 'cleanup':
        return fillTemplate(text, { reason: problem.reason })
      case 'disk':
        return fillTemplate(text, {
          freespace: formatSentSize(locale, problem.freeBytes),
        })
      case 'plugin':
        return fillTemplate(text, {
          plugin: problem.name,
          reason: problem.reason,
        })
    }
  }
  return {
    itemCount: 1,
    getValues: () => ({ problem: clean(getText()) }),
    link: problem.code === 'plugin' ? ROUTES.plugins : ROUTES.statistics,
    data: { problem },
  }
}
