'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import {
  addInstalledPlugin,
  deleteInstalledPlugin,
  getInstalledPlugin,
  isPluginInstalled,
  saveLatestVersion,
  updateInstalledPlugin,
} from '@/lib/db/installedPlugins'
import {
  removePluginState,
  removeUnknownPluginData,
  savePluginState,
} from '@/lib/db/plugins'
import { syncPluginEvents } from '@/lib/db/serverNotifications'
import {
  fetchManifest,
  fetchPlugin,
  PluginError,
} from '@/lib/plugins/fetchPlugin'
import type { InstalledPlugin, PluginSearchState } from '@/types/plugins'
import { getInstalledKey } from '@/utils/installedPluginKey'
import { parseRepository } from '@/utils/pluginRepository'

type Failure = { error: string }

/** An action can be called by anyone, not only from the page. */
const getAdminError = async () => {
  const user = await getCurrentUser()
  if (!user) {
    return (await getTranslations('common'))('signedOut')
  }
  return user.role === 'admin'
    ? null
    : (await getTranslations('plugins.errors'))('notAdmin')
}

const getReason = async (error: unknown) => {
  const t = await getTranslations('plugins.errors')
  if (error instanceof PluginError) {
    return t(error.problem)
  }
  throw error
}

const getInstalled = async (
  id: number
): Promise<
  { plugin: InstalledPlugin; error?: never } | { plugin?: never; error: string }
> => {
  const error = await getAdminError()
  if (error) {
    return { error }
  }
  const plugin = getInstalledPlugin(Number(id))
  return plugin
    ? { plugin }
    : { error: (await getTranslations('plugins.errors'))('notInstalled') }
}

const revalidate = () => revalidatePath('/', 'layout')

export const findPlugin = async (
  _state: PluginSearchState,
  formData: FormData
): Promise<PluginSearchState> => {
  const error = await getAdminError()
  if (error) {
    return { error }
  }
  const t = await getTranslations('plugins.errors')
  const repository = parseRepository(String(formData.get('address')))
  if (!repository) {
    return { error: t('notGitHub') }
  }
  if (isPluginInstalled(repository)) {
    return { error: t('alreadyInstalled') }
  }
  try {
    return {
      preview: {
        repository,
        manifest: (await fetchPlugin(repository)).manifest,
      },
    }
  } catch (cause) {
    return { error: await getReason(cause) }
  }
}

export const installPlugin = async (
  address: string,
  version: string
): Promise<Failure> => {
  const error = await getAdminError()
  if (error) {
    return { error }
  }
  const t = await getTranslations('plugins.errors')
  const repository = parseRepository(String(address))
  if (!repository) {
    return { error: t('notGitHub') }
  }
  try {
    const { manifest, code } = await fetchPlugin(repository)
    if (manifest.version !== version) {
      return { error: t('changed') }
    }
    const isNew = transaction(() => {
      if (isPluginInstalled(repository)) {
        return false
      }
      const id = getInstalledKey(addInstalledPlugin(repository, manifest, code))
      savePluginState({ id, settings: manifest.settings }, { isEnabled: true })
      return true
    })
    if (!isNew) {
      return { error: t('alreadyInstalled') }
    }
  } catch (cause) {
    return { error: await getReason(cause) }
  }
  revalidate()
  redirect(ROUTES.plugins, RedirectType.replace)
}

export const checkPlugin = async (
  id: number
): Promise<Failure | { hasUpdate: boolean }> => {
  const { plugin, error } = await getInstalled(id)
  if (!plugin) {
    return { error }
  }
  try {
    const { version } = await fetchManifest(plugin.repository)
    saveLatestVersion(plugin.id, version)
    revalidate()
    return { hasUpdate: version !== plugin.manifest.version }
  } catch (cause) {
    return { error: await getReason(cause) }
  }
}

export const updatePlugin = async (
  id: number,
  version: string
): Promise<Failure | { version: string; isUpdated: boolean }> => {
  const { plugin, error } = await getInstalled(id)
  if (!plugin) {
    return { error }
  }
  try {
    const { manifest, code } = await fetchPlugin(plugin.repository)
    if (manifest.version !== version) {
      saveLatestVersion(plugin.id, manifest.version)
      revalidate()
      return { version: manifest.version, isUpdated: false }
    }
    transaction(() => {
      updateInstalledPlugin(plugin.id, manifest, code)
      syncPluginEvents()
    })
    revalidate()
    return { version: manifest.version, isUpdated: true }
  } catch (cause) {
    return { error: await getReason(cause) }
  }
}

export const removePlugin = async (id: number): Promise<Failure> => {
  const { plugin, error } = await getInstalled(id)
  if (!plugin) {
    return { error }
  }
  transaction(() => {
    deleteInstalledPlugin(plugin.id)
    removePluginState(getInstalledKey(plugin.id))
    removeUnknownPluginData()
    syncPluginEvents()
  })
  revalidate()
  redirect(ROUTES.plugins, RedirectType.replace)
}
