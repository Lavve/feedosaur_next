import { AI_SUMMARY_EVENT } from '@/constants/events'
import { AiError } from '@/lib/ai/AiError'
import { summarizeArticles } from '@/lib/ai/summarizeArticles'
import { getAiSettings } from '@/lib/db/aiSettings'
import { transaction } from '@/lib/db/client'
import { addEvent, solveEvents } from '@/lib/db/events'
import {
  getArticlesToSummarize,
  getDueSummaries,
  notifyAboutSummary,
} from '@/lib/db/notificationQueue'
import { saveTemplateNotified } from '@/lib/db/notificationTemplates'
import { toFeedError } from '@/lib/feeds/errors'
import type { DueTemplate } from '@/types/notifications'

const askForSummary = async (due: DueTemplate, signal: AbortSignal) => {
  const { articles, locale } = getArticlesToSummarize(due)
  if (articles.length === 0 || !locale) {
    return null
  }
  const settings = getAiSettings(due.userId)
  if (!settings) {
    throw new AiError('no_service', 'No AI service is connected')
  }
  return summarizeArticles(settings, articles, locale, signal)
}

const createSummary = async (due: DueTemplate, signal: AbortSignal) => {
  const { userId, template, notifiedAt } = due
  const askedAt = Date.now()
  // Saved first: if nothing can be saved, the service must not be asked and
  // paid for again every few seconds
  saveTemplateNotified(template.id, askedAt)
  try {
    const summary = await askForSummary(due, signal)
    transaction(() => {
      if (summary !== null) {
        solveEvents('ai', AI_SUMMARY_EVENT, userId)
      }
      notifyAboutSummary(due, askedAt, summary)
    })
  } catch (cause) {
    if (signal.aborted) {
      saveTemplateNotified(template.id, notifiedAt)
      return
    }
    const error = toFeedError(cause)
    console.warn(`No summary for template ${template.id}: ${error.message}`)
    transaction(() => {
      addEvent(userId, AI_SUMMARY_EVENT, {
        kind: 'ai',
        errorCode: error.code,
        answer: error instanceof AiError ? error.answer : null,
      })
      notifyAboutSummary(due, askedAt, null)
    })
  }
}

/** Takes as long as the services do, so nothing else should wait for it. */
export const createSummaries = async (signal: AbortSignal) => {
  const users = Map.groupBy(getDueSummaries(), ({ userId }) => userId)
  await Promise.all(
    Array.from(users.values(), async templates => {
      for (const due of templates) {
        if (signal.aborted) {
          return
        }
        await createSummary(due, signal)
      }
    })
  )
}
