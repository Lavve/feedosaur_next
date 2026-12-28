import type { SQLOutputValue } from 'node:sqlite'
import { MAX_TEMPLATES, TEMPLATE_PRESETS } from '@/constants/notifications'
import type { Locale } from '@/i18n/locales'
import { getDb } from '@/lib/db/client'
import { getTargets } from '@/lib/db/notificationTargets'
import { getPresetName, getPresetText } from '@/lib/notifications/texts'
import type { UserRole } from '@/types/auth'
import type {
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
import { isSameTemplate } from '@/utils/template'

const SELECT_TEMPLATES = `SELECT t.id, t.event, t.preset, t.name, t.title, t.body,
  t.enabled, t.all_targets,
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
  { event, targetIds, filterCount }: NotificationTemplate,
  targets: NotificationTarget[]
): TemplateProblem | null => {
  if (targetIds?.length === 0) {
    return 'noTarget'
  }
  if (
    targetIds &&
    !targets.some(({ id, isEnabled }) => isEnabled && targetIds.includes(id))
  ) {
    return 'targetsOff'
  }
  return event === 'filter' && filterCount === 0 ? 'noFilter' : null
}

export const getTemplateSummaries = (
  userId: number,
  role: UserRole,
  locale: Locale
): TemplateSummary[] => {
  const targets = getTargets(userId)
  return getTemplates(userId)
    .filter(({ event }) => getEvents(role).includes(event))
    .map(template => {
      const { id, event, preset, name, isEnabled, targetIds, filterCount } =
        template
      return {
        id,
        event,
        name: name ?? getPresetName(preset, locale),
        isEnabled,
        filterCount,
        targets: targets
          .filter(
            target =>
              target.isEnabled && (targetIds?.includes(target.id) ?? true)
          )
          .map(target => ({ name: target.name, kind: target.kind })),
        problem: getProblem(template, targets),
      }
    })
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
    `INSERT INTO notification_templates (user_id, event, preset, enabled)
     VALUES (?, ?, ?, ?)`
  )
  for (const [preset, { event, isEnabled }] of Object.entries(
    TEMPLATE_PRESETS
  )) {
    insert.run(userId, event, preset, isEnabled ? 1 : 0)
  }
}

/** A text that is not changed is not saved, so it follows the language. */
const toColumns = (
  { name, title, body, targetIds }: TemplateDraft,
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
  }
}

const saveTargetIds = (id: number, targetIds: number[] | null) => {
  const db = getDb()
  db.prepare(
    'DELETE FROM notification_template_targets WHERE template_id = ?'
  ).run(id)
  const insert = db.prepare(
    `INSERT INTO notification_template_targets (template_id, target_id)
     VALUES (?, ?)`
  )
  for (const targetId of targetIds ?? []) {
    insert.run(id, targetId)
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
         (user_id, event, preset, name, title, body, all_targets)
       VALUES (:userId, :event, :event, :name, :title, :body, :allTargets)`
    )
    .run({ userId, event, ...toColumns(draft, event, locale) })
  saveTargetIds(Number(lastInsertRowid), draft.targetIds)
  return true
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
         body = :body, all_targets = :allTargets
       WHERE id = :id`
  ).run({ id, event: draft.event, preset, ...toColumns(draft, preset, locale) })
  if (draft.event !== 'filter') {
    db.prepare('DELETE FROM filter_templates WHERE template_id = ?').run(id)
  }
  saveTargetIds(id, draft.targetIds)
}

export const setTemplateEnabled = (id: number, isEnabled: boolean) => {
  getDb()
    .prepare('UPDATE notification_templates SET enabled = ? WHERE id = ?')
    .run(isEnabled ? 1 : 0, id)
}

export const deleteTemplate = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM notification_templates WHERE user_id = ? AND id = ?')
    .run(userId, id)
}
