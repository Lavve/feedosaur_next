import type { SQLOutputValue } from 'node:sqlite'
import { PLUGIN_CHECK_INTERVAL_MS } from '@/constants/plugins'
import { getDb } from '@/lib/db/client'
import { solveEvents } from '@/lib/db/events'
import type { InstalledPlugin, PluginManifest } from '@/types/plugins'

const COLUMNS = 'id, repository, manifest, revision, latest_version, error'

const toInstalledPlugin = (
  row: Record<string, SQLOutputValue>
): InstalledPlugin => ({
  id: Number(row.id),
  repository: String(row.repository),
  manifest: JSON.parse(String(row.manifest)),
  revision: Number(row.revision),
  latestVersion: String(row.latest_version),
  error: row.error === null ? null : String(row.error),
})

export const getPluginSubject = (id: number) => `plugin:${id}`

export const getInstalledPlugins = () =>
  getDb()
    .prepare(`SELECT ${COLUMNS} FROM installed_plugins ORDER BY id`)
    .all()
    .map(toInstalledPlugin)

export const getInstalledPlugin = (id: number) => {
  const row = getDb()
    .prepare(`SELECT ${COLUMNS} FROM installed_plugins WHERE id = ?`)
    .get(id)
  return row ? toInstalledPlugin(row) : null
}

export const isPluginInstalled = (repository: string) =>
  getDb()
    .prepare('SELECT 1 FROM installed_plugins WHERE repository = ?')
    .get(repository) !== undefined

export const getInstalledCode = (id: number) => {
  const row = getDb()
    .prepare('SELECT code FROM installed_plugins WHERE id = ?')
    .get(id)
  return row ? String(row.code) : null
}

export const addInstalledPlugin = (
  repository: string,
  manifest: PluginManifest,
  code: string
) => {
  const { lastInsertRowid } = getDb()
    .prepare(
      `INSERT INTO installed_plugins
         (repository, manifest, code, latest_version, checked_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      repository,
      JSON.stringify(manifest),
      code,
      manifest.version,
      Date.now()
    )
  return Number(lastInsertRowid)
}

export const updateInstalledPlugin = (
  id: number,
  manifest: PluginManifest,
  code: string
) => {
  getDb()
    .prepare(
      `UPDATE installed_plugins SET
         manifest = ?, code = ?, latest_version = ?, checked_at = ?,
         revision = revision + 1, error = NULL
       WHERE id = ?`
    )
    .run(JSON.stringify(manifest), code, manifest.version, Date.now(), id)
  solveEvents('problem', getPluginSubject(id))
}

export const deleteInstalledPlugin = (id: number) => {
  getDb().prepare('DELETE FROM installed_plugins WHERE id = ?').run(id)
  solveEvents('problem', getPluginSubject(id))
}

export const requestNewRevision = (id: number) => {
  getDb()
    .prepare(
      'UPDATE installed_plugins SET revision = revision + 1 WHERE id = ?'
    )
    .run(id)
}

export const saveInstalledError = (id: number, error: string | null) => {
  getDb()
    .prepare('UPDATE installed_plugins SET error = ? WHERE id = ?')
    .run(error, id)
  if (error === null) {
    solveEvents('problem', getPluginSubject(id))
  }
}

export const getPluginsToCheck = () =>
  getDb()
    .prepare(`SELECT ${COLUMNS} FROM installed_plugins WHERE checked_at < ?`)
    .all(Date.now() - PLUGIN_CHECK_INTERVAL_MS)
    .map(toInstalledPlugin)

export const saveLatestVersion = (id: number, version: string | null) => {
  getDb()
    .prepare(
      `UPDATE installed_plugins SET
         latest_version = COALESCE(?, latest_version), checked_at = ?
       WHERE id = ?`
    )
    .run(version, Date.now(), id)
}
