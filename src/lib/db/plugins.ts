import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getDb, transaction } from '@/lib/db/client'
import { ALL_PLUGINS } from '@/lib/plugins/findPlugin'
import type {
  ActivePlugin,
  JsonValue,
  Plugin,
  PluginArticle,
  PluginState,
} from '@/types/plugins'

const PLUGINS_KEY = 'plugins'

type SavedStates = Record<string, Partial<PluginState> | undefined>

/** Plugins are off until an administrator turns them on. */
export const getPluginState = ({ id, settings }: Plugin): PluginState => {
  const saved = getAppSetting<SavedStates>(PLUGINS_KEY)?.[id]
  return {
    isEnabled: saved?.isEnabled ?? false,
    settings: Object.fromEntries(
      Object.entries(settings ?? {}).map(([key, setting]) => [
        key,
        saved?.settings?.[key] ?? setting.default,
      ])
    ),
  }
}

export const savePluginState = (
  plugin: Plugin,
  changes: Partial<PluginState>
) =>
  transaction(() =>
    setAppSetting(PLUGINS_KEY, {
      ...getAppSetting<SavedStates>(PLUGINS_KEY),
      [plugin.id]: { ...getPluginState(plugin), ...changes },
    })
  )

const getEnabledPlugins = () =>
  ALL_PLUGINS.filter(plugin => getPluginState(plugin).isEnabled)

export const getActivePlugins = (): ActivePlugin[] =>
  getEnabledPlugins().map(plugin => ({
    id: plugin.id,
    settings: getPluginState(plugin).settings,
  }))

export const getPluginData = (articleIds: number[]) => {
  const data = new Map<number, Record<string, JsonValue>>()
  const plugins = getEnabledPlugins().map(({ id }) => id)
  if (plugins.length === 0 || articleIds.length === 0) {
    return data
  }
  const rows = getDb()
    .prepare(
      `SELECT article_id, plugin, value FROM plugin_article_data
       WHERE article_id IN (SELECT value FROM json_each(?))
         AND plugin IN (SELECT value FROM json_each(?))
         AND value IS NOT NULL`
    )
    .all(JSON.stringify(articleIds), JSON.stringify(plugins))
  for (const row of rows) {
    const id = Number(row.article_id)
    data.set(id, {
      ...data.get(id),
      [String(row.plugin)]: JSON.parse(String(row.value)),
    })
  }
  return data
}

type PendingArticle = PluginArticle & { id: number }

export const getPendingArticles = (
  { id, articleData }: Plugin,
  beforeId: number,
  limit: number
): PendingArticle[] =>
  getDb()
    .prepare(
      `SELECT a.id, a.title, a.url,
         COALESCE(a.full_html, a.content_html) AS html
       FROM articles a
       LEFT JOIN plugin_article_data d
         ON d.article_id = a.id AND d.plugin = :plugin
       WHERE a.id < :beforeId AND (
         d.article_id IS NULL OR d.version <> :version
         OR a.updated_at >= d.created_at)
       ORDER BY a.id DESC
       LIMIT :limit`
    )
    .all({
      plugin: id,
      beforeId,
      version: articleData?.version ?? 0,
      limit,
    })
    .map(row => ({
      id: Number(row.id),
      title: String(row.title),
      url: row.url === null ? null : String(row.url),
      html: row.html === null ? null : String(row.html),
    }))

export const savePluginData = (
  { id, articleData }: Plugin,
  results: { articleId: number; value: JsonValue }[]
) => {
  const now = Date.now()
  // The article may have been removed since it was read
  const save = getDb().prepare(
    `INSERT INTO plugin_article_data
       (article_id, plugin, version, value, created_at)
     SELECT id, ?, ?, ?, ? FROM articles WHERE id = ?
     ON CONFLICT (article_id, plugin) DO UPDATE SET
       version = excluded.version, value = excluded.value,
       created_at = excluded.created_at`
  )
  transaction(() => {
    for (const { articleId, value } of results) {
      save.run(
        id,
        articleData?.version ?? 0,
        value === null ? null : JSON.stringify(value),
        now,
        articleId
      )
    }
  })
}

export const removeUnknownPluginData = () => {
  getDb()
    .prepare(
      `DELETE FROM plugin_article_data
       WHERE plugin NOT IN (SELECT value FROM json_each(?))`
    )
    .run(JSON.stringify(ALL_PLUGINS.map(({ id }) => id)))
}

export const getEnabledPluginsWithData = () =>
  getEnabledPlugins().filter(({ articleData }) => articleData)

const PLUGIN_RUN_KEY = 'plugins.requestedAt'

/** Both the app and the worker fetch feeds, but only the worker runs plugins. */
export const requestPluginRun = () => setAppSetting(PLUGIN_RUN_KEY, Date.now())

export const getPluginRunRequest = () => getAppSetting<number>(PLUGIN_RUN_KEY)
