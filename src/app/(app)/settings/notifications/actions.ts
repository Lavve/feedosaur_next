'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import {
  MAX_TARGETS,
  MAX_TEMPLATES,
  TELEGRAM_TOKEN,
  TEMPLATE_VARIABLES,
} from '@/constants/notifications'
import { ROUTES } from '@/constants/routes'
import { getSendErrorText } from '@/i18n/sendErrorText'
import { getCurrentUser, getSessionHash } from '@/lib/auth/session'
import { getCategories, getCategoryFeeds } from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import {
  addTarget,
  changeTarget,
  deleteTarget,
  getDeviceTargetId,
  getTarget,
  getTargets,
  saveTargetError,
  saveTargetWorks,
  setTargetEnabled,
} from '@/lib/db/notificationTargets'
import {
  addTemplate,
  changeTemplate,
  deleteTemplate,
  getTemplate,
  setTemplateEnabled,
} from '@/lib/db/notificationTemplates'
import { getTimeZone, saveTimeZone } from '@/lib/db/timeZone'
import { getUserSettings } from '@/lib/db/userSettings'
import { toFeedError } from '@/lib/feeds/errors'
import { createTestMessage } from '@/lib/notifications/createTestMessage'
import { findTelegramChat } from '@/lib/notifications/findTelegramChat'
import { sendMessage } from '@/lib/notifications/sendMessage'
import type {
  ActionResult,
  TargetDraft,
  TelegramChat,
  TemplateDraft,
} from '@/types/notifications'
import { getEvents } from '@/utils/notificationEvents'
import { parseTargetDraft } from '@/utils/targetDraft'
import { findUnknownVariable } from '@/utils/template'
import { hasSource, parseTemplateDraft } from '@/utils/templateDraft'
import { resolveUrl } from '@/utils/urls'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const showNotifications = () => {
  revalidatePath(ROUTES.home, 'layout')
  redirect(ROUTES.notifications, RedirectType.replace)
}

const getContext = async (origin: string) => ({
  appUrl: resolveUrl(String(origin), String(origin))?.replace(/\/$/, '') ?? '',
  locale: await getLocale(),
})

export const submitTarget = async (
  id: number | null,
  input: TargetDraft,
  origin: string,
  isTested: boolean,
  isEnabled: boolean,
  timeZone: string
): Promise<ActionResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('notifications.errors')
  const draft = parseTargetDraft(input)
  if (typeof draft === 'string') {
    return { error: t(draft) }
  }
  const context = await getContext(origin)
  saveTimeZone(user.id, String(timeZone))
  const sessionHash = draft.kind === 'device' ? await getSessionHash() : null
  // A browser that is added again takes the place of the old one
  const changedId =
    id ?? (sessionHash && getDeviceTargetId(user.id, sessionHash))
  if (changedId === null) {
    if (
      !transaction(() =>
        addTarget(user.id, draft, context, isTested === true, sessionHash)
      )
    ) {
      return { error: t('tooMany', { max: MAX_TARGETS }) }
    }
    return showNotifications()
  }
  const target = getTarget(user.id, Number(changedId))
  if (!target) {
    return { error: t('notFound') }
  }
  transaction(() => {
    changeTarget(target.id, draft, context, isTested === true)
    setTargetEnabled(target.id, isEnabled === true)
  })
  return showNotifications()
}

export const testTarget = async (
  id: number | null,
  input: TargetDraft,
  origin: string
): Promise<ActionResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  if (!isFeatureOn('notifications')) {
    return { error: (await getTranslations('notifications.errors'))('off') }
  }
  // The name is not needed for a test
  const draft = parseTargetDraft({ ...input, name: 'test' })
  if (typeof draft === 'string') {
    return { error: (await getTranslations('notifications.errors'))(draft) }
  }
  const saved = id === null ? null : getTarget(user.id, Number(id))
  // A test of another address says nothing about the saved one
  const targetId = saved?.url === draft.url ? saved.id : null
  const { appUrl, locale } = await getContext(origin)
  const message = createTestMessage(
    draft.kind,
    locale,
    getUserSettings(user.id),
    getTimeZone(user.id),
    appUrl
  )
  try {
    await sendMessage(draft, message)
    if (targetId !== null) {
      saveTargetWorks(targetId)
      revalidatePath(ROUTES.notifications)
    }
    return { error: null }
  } catch (cause) {
    const { code } = toFeedError(cause)
    if (targetId !== null) {
      saveTargetError(targetId, code)
      revalidatePath(ROUTES.notifications)
    }
    return {
      error: getSendErrorText(
        await getTranslations('notifications.sendErrors'),
        await getTranslations('feedErrors'),
        code,
        user.role === 'admin'
      ),
    }
  }
}

export const findChat = async (
  input: string
): Promise<{ error: string } | TelegramChat> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('notifications.errors')
  if (!isFeatureOn('notifications')) {
    return { error: t('off') }
  }
  const token = String(input).trim()
  if (!TELEGRAM_TOKEN.test(token)) {
    return { error: t('token') }
  }
  try {
    return (await findTelegramChat(token)) ?? { error: t('noChat') }
  } catch (cause) {
    const { code } = toFeedError(cause)
    return {
      error:
        code === 'http_401' || code === 'http_404'
          ? t('token')
          : getSendErrorText(
              await getTranslations('notifications.sendErrors'),
              await getTranslations('feedErrors'),
              code,
              user.role === 'admin'
            ),
    }
  }
}

export const switchTarget = async (
  id: number,
  isEnabled: boolean
): Promise<ActionResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const target = getTarget(user.id, Number(id))
  if (!target) {
    return {
      error: (await getTranslations('notifications.errors'))('notFound'),
    }
  }
  transaction(() => setTargetEnabled(target.id, isEnabled === true))
  revalidatePath(ROUTES.home, 'layout')
  return { error: null }
}

export const removeTarget = async (id: number): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  deleteTarget(user.id, Number(id))
  return showNotifications()
}

export const submitTemplate = async (
  id: number | null,
  input: TemplateDraft,
  isEnabled: boolean,
  timeZone: string
): Promise<ActionResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('notifications.errors')
  const draft = parseTemplateDraft(input)
  if (!draft || !getEvents(user.role).includes(draft.event)) {
    return { error: t('templateMissing') }
  }
  const template = id === null ? null : getTemplate(user.id, Number(id))
  if (id !== null && !template) {
    return { error: t('templateNotFound') }
  }
  const variable = findUnknownVariable(
    `${draft.title}\n${draft.body}`,
    TEMPLATE_VARIABLES[draft.event]
  )
  if (variable) {
    return { error: t('unknownVariable', { variable }) }
  }
  const { targetIds } = draft
  const chosen =
    targetIds &&
    getTargets(user.id)
      .map(target => target.id)
      .filter(targetId => targetIds.includes(targetId))
  if (chosen?.length === 0) {
    return { error: t('noTarget') }
  }
  const checked = {
    ...draft,
    targetIds: chosen,
    subscriptionIds: getCategoryFeeds(user.id)
      .map(feed => feed.id)
      .filter(feedId => draft.subscriptionIds.includes(feedId)),
    categoryIds: getCategories(user.id)
      .map(category => category.id)
      .filter(categoryId => draft.categoryIds.includes(categoryId)),
  }
  if (!hasSource(checked)) {
    return { error: t(draft.source === 'feeds' ? 'noFeed' : 'noCategory') }
  }
  const locale = await getLocale()
  if (template) {
    transaction(() => {
      changeTemplate(template, checked, locale)
      setTemplateEnabled(template.id, isEnabled === true)
    })
  } else if (!transaction(() => addTemplate(user.id, checked, locale))) {
    return { error: t('tooManyTemplates', { max: MAX_TEMPLATES }) }
  }
  saveTimeZone(user.id, String(timeZone), checked.sendMinute !== null)
  return showNotifications()
}

export const switchTemplate = async (
  id: number,
  isEnabled: boolean
): Promise<ActionResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const template = getTemplate(user.id, Number(id))
  if (!template) {
    return {
      error: (await getTranslations('notifications.errors'))(
        'templateNotFound'
      ),
    }
  }
  transaction(() => setTemplateEnabled(template.id, isEnabled === true))
  revalidatePath(ROUTES.home, 'layout')
  return { error: null }
}

export const removeTemplate = async (
  id: number
): Promise<{ error: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  deleteTemplate(user.id, Number(id))
  return showNotifications()
}
