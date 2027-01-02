import type { SQLOutputValue } from 'node:sqlite'
import { MAX_TEMPLATES, TEMPLATE_PRESETS } from '@/constants/notifications'
import type { Locale } from '@/i18n/locales'
import { getCategories, getCategoryFeeds } from '@/lib/db/categories'
import { getDb } from '@/lib/db/client'
import { getTargets } from '@/lib/db/notificationTargets'
import { getPresetName, getPresetText } from '@/lib/notifications/texts'
import type { UserRole } from '@/types/auth'
import type {
  ArticleFrequency,
  ArticleSource,
  NotificationEvent,
  NotificationTarget,
  NotificationTemplate,
  TemplateDraft,
  TemplateOption,
  TemplatePreset,
  TemplateProblem,
  TemplateSummary,
} from '@/types/notifications'
import { getEvents } from '@/utils/notificationEvents'
import { sortByName } from '@/utils/sortByName'
import { isSameTemplate } from '@/utils/template'
import { DEFAULT_FREQUENCY, hasSource } from '@/utils/templateDraft'

const SELECT_TEMPLATES = `SELECT t.id, t.event, t.preset, t.name, t.title, t.body,
  t.enabled, t.all_targets, t.source, t.frequency,
  t.send_minute,
  t.skips_empty, t.sent_at,
  (SELECT json_group_array(subscription_id) FROM notification_template_feeds tf
   WHERE tf.template_id = t.id) AS subscription_ids,
  (SELECT json_group_array(category_id)
   FROM notification_template_categories tc
   WHERE tc.template_id = t.id) AS category_ids,
  (SELECT json_group_array(target_id) FROM notification_template_targets tt
   WHERE tt.template_id = t.id) AS target_ids,
  (SELECT COUNT(*) FROM filter_templates ft
   JOIN filters fi ON fi.id = ft.filter_id
   WHERE ft.template_id = t.id AND fi.notifies = 1 AND fi.enabled = 1
  ) AS filter_count
FROM notification_templates t`

const toTemplate = (
  row: Record<string, SQLOutputValue>
): NotificationTemplate => ({
  id: Number(row.id),
  event: row.event as NotificationEvent,
  preset: row.preset as TemplatePreset,
  name: row.name === null ? null : String(row.name),
  text:
    row.title === null
      ? null
      : { title: String(row.title), body: String(row.body) },
  isEnabled: row.enabled === 1,
  targetIds: row.all_targets === 1 ? null : JSON.parse(String(row.target_ids)),
  filterCount: Number(row.filter_count),
  source: row.source as ArticleSource,
  frequency: row.frequency as ArticleFrequency,
  sendMinute: row.send_minute === null ? null : Number(row.send_minute),
  skipsEmpty: row.skips_empty === 1,
  sentAt: row.sent_at === null ? null : Number(row.sent_at),
  subscriptionIds: JSON.parse(String(row.subscription_ids)),
  categoryIds: JSON.parse(String(row.category_ids)),
})

export const getTemplates = (userId: number) =>
  getDb()
    .prepare(`${SELECT_TEMPLATES} WHERE t.user_id = ? ORDER BY t.id`)
    .all(userId)
    .map(toTemplate)

export const getTemplate = (userId: number, id: number) => {
  const row = getDb()
    .prepare(`${SELECT_TEMPLATES} WHERE t.user_id = ? AND t.id = ?`)
    .get(userId, id)
  return row ? toTemplate(row) : null
}

export const countActiveTemplates = (userId: number, role: UserRole) =>
  getTemplates(userId).filter(
    ({ event, isEnabled }) => isEnabled && getEvents(role).includes(event)
  ).length

const getProblem = (
  template: NotificationTemplate,
  targets: NotificationTarget[]
): TemplateProblem | null => {
  const { event, targetIds, filterCount, source } = template
  if (targetIds?.length === 0) {
    return 'noTarget'
  }
  if (
    targetIds &&
    !targets.some(({ id, isEnabled }) => isEnabled && targetIds.includes(id))
  ) {
    return 'targetsOff'
  }
  if (event === 'article' && !hasSource(template)) {
    return source === 'feeds' ? 'noFeed' : 'noCategory'
  }
  return event === 'filter' && filterCount === 0 ? 'noFilter' : null
}

const getPlaces = (
  userId: number,
  { source, subscriptionIds, categoryIds }: NotificationTemplate
) => {
  switch (source) {
    case 'all':
      return []
    case 'feeds':
      return getCategoryFeeds(userId)
        .filter(({ id }) => subscriptionIds.includes(id))
        .map(({ title }) => title)
    case 'categories':
      return getCategories(userId)
        .filter(({ id }) => categoryIds.includes(id))
        .map(({ name }) => name)
  }
}

export const getTemplateSummaries = (
  userId: number,
  role: UserRole,
  locale: Locale
): TemplateSummary[] => {
  const targets = getTargets(userId)
  const summaries = getTemplates(userId)
    .filter(({ event }) => getEvents(role).includes(event))
    .map(template => {
      const { id, event, preset, name, isEnabled, targetIds, filterCount } =
        template
      return {
        id,
        event,
        name: name ?? getPresetName(preset, locale),
        isEnabled,
        sentAt: template.sentAt,
        filterCount,
        source: template.source,
        skipsEmpty: template.skipsEmpty,
        places: getPlaces(userId, template),
        targets: targets
          .filter(target => target.isEnabled && targetIds?.includes(target.id))
          .map(target => ({ name: target.name, kind: target.kind })),
        problem: getProblem(template, targets),
      }
    })
  return sortByName(summaries, locale)
}

/** What a filter can choose from. */
export const getTemplateOptions = (
  userId: number,
  role: UserRole,
  locale: Locale
): TemplateOption[] =>
  getTemplateSummaries(userId, role, locale)
    .filter(({ event }) => event === 'filter')
    .map(({ id, name, isEnabled, problem }) => ({
      id,
      name,
      isSending: isEnabled && (problem === null || problem === 'noFilter'),
    }))

export const addPresetTemplates = (userId: number) => {
  const insert = getDb().prepare(
    `INSERT INTO notification_templates
       (user_id, event, preset, enabled, frequency)
     VALUES (?, ?, ?, ?, ?)`
  )
  for (const [preset, { event, isEnabled, ...rest }] of Object.entries(
    TEMPLATE_PRESETS
  )) {
    const frequency = 'frequency' in rest ? rest.frequency : DEFAULT_FREQUENCY
    insert.run(userId, event, preset, isEnabled ? 1 : 0, frequency)
  }
}

/** A text that is not changed is not saved, so it follows the language. */
const toColumns = (
  {
    name,
    title,
    body,
    targetIds,
    source,
    frequency,
    sendMinute,
    skipsEmpty,
  }: TemplateDraft,
  preset: TemplatePreset,
  locale: Locale
) => {
  const isPresetText = isSameTemplate(
    { title, body },
    getPresetText(preset, locale)
  )
  return {
    name: name === getPresetName(preset, locale) ? null : name,
    title: isPresetText ? null : title,
    body: isPresetText ? null : body,
    allTargets: targetIds === null ? 1 : 0,
    source,
    frequency,
    sendMinute,
    skipsEmpty: skipsEmpty ? 1 : 0,
  }
}

const saveChosen = (
  id: number,
  { targetIds, subscriptionIds, categoryIds }: TemplateDraft
) => {
  const db = getDb()
  const chosen = [
    ['notification_template_targets', 'target_id', targetIds ?? []],
    ['notification_template_feeds', 'subscription_id', subscriptionIds],
    ['notification_template_categories', 'category_id', categoryIds],
  ] as const
  for (const [table, column, chosenIds] of chosen) {
    db.prepare(`DELETE FROM ${table} WHERE template_id = ?`).run(id)
    const insert = db.prepare(
      `INSERT INTO ${table} (template_id, ${column}) VALUES (?, ?)`
    )
    for (const chosenId of chosenIds) {
      insert.run(id, chosenId)
    }
  }
}

/** Must run in a transaction. Returns false when there are too many. */
export const addTemplate = (
  userId: number,
  draft: TemplateDraft,
  locale: Locale
) => {
  if (getTemplates(userId).length >= MAX_TEMPLATES) {
    return false
  }
  const { event } = draft
  const { lastInsertRowid } = getDb()
    .prepare(
      `INSERT INTO notification_templates
         (user_id, event, preset, name, title, body, all_targets, source,
          frequency, send_minute, skips_empty)
       VALUES (:userId, :event, :event, :name, :title, :body, :allTargets,
         :source, :frequency, :sendMinute, :skipsEmpty)`
    )
    .run({ userId, event, ...toColumns(draft, event, locale) })
  saveChosen(Number(lastInsertRowid), draft)
  return true
}

/** What came after the time stays. */
export const dropArticles = (templateId: number, time = Date.now()) => {
  getDb()
    .prepare(
      `DELETE FROM notification_template_articles
       WHERE template_id = ? AND created_at <= ?`
    )
    .run(templateId, time)
}

/**
 * Must run in a transaction. A template that is no longer for filters is taken
 * away from those that use it.
 */
export const changeTemplate = (
  { id, event, preset: oldPreset }: NotificationTemplate,
  draft: TemplateDraft,
  locale: Locale
) => {
  const preset = event === draft.event ? oldPreset : draft.event
  const db = getDb()
  db.prepare(
    `UPDATE notification_templates SET event = :event, preset = :preset, name = :name, title = :title,
         body = :body, all_targets = :allTargets, source = :source,
         frequency = :frequency, send_minute = :sendMinute,
         skips_empty = :skipsEmpty
       WHERE id = :id`
  ).run({ id, event: draft.event, preset, ...toColumns(draft, preset, locale) })
  if (draft.event !== 'filter') {
    db.prepare('DELETE FROM filter_templates WHERE template_id = ?').run(id)
  }
  if (draft.event !== 'article') {
    dropArticles(id)
  }
  // Otherwise a time that has already passed today would send right away
  if (draft.sendMinute !== null) {
    saveTemplateNotified(id, Date.now())
  }
  saveChosen(id, draft)
}

/** Must run in a transaction. */
export const setTemplateEnabled = (id: number, isEnabled: boolean) => {
  getDb()
    .prepare('UPDATE notification_templates SET enabled = ? WHERE id = ?')
    .run(isEnabled ? 1 : 0, id)
  if (!isEnabled) {
    dropArticles(id)
  }
}

export const saveTemplateNotified = (id: number, time: number | null) => {
  getDb()
    .prepare('UPDATE notification_templates SET notified_at = ? WHERE id = ?')
    .run(time, id)
}

export const saveTemplateSent = (id: number) => {
  getDb()
    .prepare('UPDATE notification_templates SET sent_at = ? WHERE id = ?')
    .run(Date.now(), id)
}

export const deleteTemplate = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM notification_templates WHERE user_id = ? AND id = ?')
    .run(userId, id)
}
