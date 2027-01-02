import { useTranslations } from 'next-intl'
import { useSizeText } from '@/hooks/useSizeText'
import { getAiReasonText } from '@/i18n/aiReasonText'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { EventRecord } from '@/types/events'
import type { ServerProblem } from '@/types/notifications'

export const useEventText = (isAdmin: boolean) => {
  const t = useTranslations('events')
  const tAi = useTranslations('ai')
  const tFeedErrors = useTranslations('feedErrors')
  const tProfile = useTranslations('profile')
  const formatSize = useSizeText()

  const getProblemText = (problem: ServerProblem) => {
    switch (problem.code) {
      case 'cleanup':
        return { title: t('cleanup'), text: problem.reason }
      case 'disk':
        return {
          title: t('disk'),
          text: t('diskText', { size: formatSize(problem.freeBytes) }),
        }
      case 'plugin':
        return {
          title: t('pluginOff', { name: problem.name }),
          text: problem.reason,
        }
    }
  }

  return (record: EventRecord) => {
    switch (record.kind) {
      case 'feed':
        return {
          title: t('feed', { title: record.title }),
          text: getFeedErrorText(tFeedErrors, record.errorCode, isAdmin),
        }
      case 'signin':
        return {
          title: t('signin'),
          text: record.device ?? tProfile('unknownDevice'),
        }
      case 'ai':
        return {
          title: t('ai'),
          text: getAiReasonText(tAi, tFeedErrors, record, isAdmin),
        }
      case 'update':
        return {
          title: t('update', { version: record.version }),
          text: t('updateText'),
        }
      case 'plugin':
        return {
          title: t('plugin', { name: record.name, version: record.version }),
          text: t('pluginText'),
        }
      case 'member':
        return {
          title: t('member', { name: record.name }),
          text: t('memberText'),
        }
      case 'problem':
        return getProblemText(record.problem)
    }
  }
}
