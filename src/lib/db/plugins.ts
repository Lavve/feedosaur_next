import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getDb, transaction } from '@/lib/db/client'
import {
  getInstalledPlugins,
  requestNewRevision,
  saveInstalledError,
} from '@/lib/db/installedPlugins'
import { ALL_PLUGINS } from '@/lib/plugins/findPlugin'
import type {
  ActivePlugin,
  JsonValue,
  PluginArticle,
  PluginId,
  PluginInfo,
  PluginState,
} from '@/types/plugins'
import { getInstalledKey, toInstalledId } from '@/utils/installedPluginKey'
import { isAllowedNumber } from '@/utils/pluginState'

const PLUGINS_KEY = 'plugins'

type SavedStates = Record<string, Partial<PluginState> | undefined>

/** The ones in this repository first. */
export const getAllPlugins = (): PluginInfo[] => [
  ...ALL_PLUGINS.map(({ id, settings, articleData }) => ({
    id,
    settings,
    dataVersion: articleData?.version ?? null,
  })),
  ...getInstalledPlugins().map(({ id, manifest, revision }) => ({
    id: getInstalledKey(id),
    settings: manifest.settings,
    dataVersion: revision,
  })),
]

/** Plugins are off until an administrator turns them on. */
export const getPluginState = ({
  id,
  settings,
}: Pick<PluginInfo, 'id' | 'settings'>): PluginState => {
  const saved = getAppSetting<SavedStates>(PLUGINS_KEY)?.[id]
  return {
    isEnabled: saved?.isEnabled ?? false,
    settings: Object.fromEntries(
      Object.entries(settings ?? {}).map(([key, setting]) => [
        key,
        // An update can have changed what is allowed
        isAllowedNumber(saved?.settings?.[key], setting)
          ? saved?.settings?.[key]
          : setting.default,
      ])
    ),
  }
}

export const savePluginState = (
  plugin: Pick<PluginInfo, 'id' | 'settings'>,
  changes: Partial<PluginState>
) => {
  setAppSetting(PLUGINS_KEY, {
    ...getAppSetting<SavedStates>(PLUGINS_KEY),
    [plugin.id]: { ...getPluginState(plugin), ...changes },
  })
  const installedId = toInstalledId(plugin.id)
  if (installedId !== null) {
    if (changes.settings) {
      requestNewRevision(installedId)
    }
    if (changes.isEnabled) {
      saveInstalledError(installedId, null)
    }
  }
}

export const removePluginState = (id: string) => {
  const { [id]: _removed, ...others } =
    getAppSetting<SavedStates>(PLUGINS_KEY) ?? {}
  setAppSetting(PLUGINS_KEY, others)
}

const getEnabledPlugins = () =>
  getAllPlugins().filter(plugin => getPluginState(plugin).isEnabled)

export const isPluginEnabled = (id: PluginId) =>
  getEnabledPlugins().some(plugin => plugin.id === id)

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
  { id, dataVersion }: PluginInfo,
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
      version: dataVersion,
      limit,
    })
    .map(row => ({
      id: Number(row.id),
      title: String(row.title),
      url: row.url === null ? null : String(row.url),
      html: row.html === null ? null : String(row.html),
    }))

export const savePluginData = (
  { id, dataVersion }: PluginInfo,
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
        dataVersion,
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
    .run(JSON.stringify(getAllPlugins().map(({ id }) => id)))
}

export const getEnabledPluginsWithData = () =>
  getEnabledPlugins().filter(({ dataVersion }) => dataVersion !== null)

const PLUGIN_RUN_KEY = 'plugins.requestedAt'

/** Both the app and the worker fetch feeds, but only the worker runs plugins. */
export const requestPluginRun = () => setAppSetting(PLUGIN_RUN_KEY, Date.now())

export const getPluginRunRequest = () => getAppSetting<number>(PLUGIN_RUN_KEY)
