import { getLocale, getTranslations } from 'next-intl/server'
import { AI_ARTICLE_TEXT_MAX_LENGTH } from '@/constants/ai'
import { getAiErrorText } from '@/i18n/aiErrorText'
import { AiError } from '@/lib/ai/AiError'
import { summarizeArticle } from '@/lib/ai/summarizeArticle'
import { badRequest, notFound, readJson, withUser } from '@/lib/api/withUser'
import { getAiSettings } from '@/lib/db/aiSettings'
import {
  getArticleToSummarize,
  getSavedSummary,
  getSummarySource,
  saveSummary,
} from '@/lib/db/articleSummaries'
import { isFeatureOn } from '@/lib/db/features'
import type { ArticleSummaryResult } from '@/types/articles'

const answer = (result: ArticleSummaryResult) => Response.json(result)

/** Without isConfirmed, only a summary that is already saved is given. */
export const POST = withUser<{ id: string }>(async (request, user, params) => {
  const id = Number(params.id)
  const body = await readJson(request)
  if (!Number.isSafeInteger(id) || !body) {
    return badRequest()
  }
  if (!isFeatureOn('ai')) {
    return answer({ error: (await getTranslations('ai.errors'))('off') })
  }
  const article = getArticleToSummarize(user.id, id)
  if (!article) {
    return notFound()
  }
  if (article.noSummary) {
    const t = await getTranslations('articles.noSummary')
    return answer({ error: t(article.noSummary) })
  }
  const locale = await getLocale()
  const source = getSummarySource(locale, article)
  const isPartial = article.text.length > AI_ARTICLE_TEXT_MAX_LENGTH
  const saved = getSavedSummary(user.id, id, source)
  if (saved !== null) {
    return answer({ error: null, summary: { text: saved, isPartial } })
  }
  if (body.isConfirmed !== true) {
    return answer({ error: null, summary: null })
  }
  try {
    const settings = getAiSettings(user.id)
    if (!settings) {
      throw new AiError('no_service', 'No AI service is connected')
    }
    const text = await summarizeArticle(settings, article, locale)
    saveSummary(user.id, id, source, text)
    return answer({ error: null, summary: { text, isPartial } })
  } catch (cause) {
    return answer({ error: await getAiErrorText(cause, user.role === 'admin') })
  }
})
