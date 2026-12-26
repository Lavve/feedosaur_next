import {
  badRequest,
  forbidden,
  notFound,
  readJson,
  withUser,
} from '@/lib/api/withUser'
import { transaction } from '@/lib/db/client'
import { getAllPlugins, savePluginState } from '@/lib/db/plugins'
import { parsePluginState } from '@/utils/pluginState'

export const PATCH = withUser<{ id: string }>(async (request, user, params) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const plugin = getAllPlugins().find(({ id }) => id === params.id)
  if (!plugin) {
    return notFound()
  }
  const body = await readJson(request)
  const changes = body && parsePluginState(plugin, body)
  if (!changes) {
    return badRequest()
  }
  transaction(() => savePluginState(plugin, changes))
  return new Response(null, { status: 204 })
})
