import { Box, Typography } from '@mui/material'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PluginDetails from '@/components/plugins/PluginDetails'
import RemovePlugin from '@/components/plugins/RemovePlugin'
import UpdatePlugin from '@/components/plugins/UpdatePlugin'
import SettingGroup from '@/components/settings/SettingGroup'
import FormActions from '@/components/ui/FormActions'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getInstalledPlugin } from '@/lib/db/installedPlugins'
import type { IdPageProps } from '@/types/components'

export const generateMetadata = createPageTitle('plugins.manageTitle')

const PluginPage = async ({ params }: IdPageProps) => {
  await requireAdmin()
  const t = await getTranslations('plugins')
  const plugin = getInstalledPlugin(Number((await params).id))
  if (!plugin) {
    redirect(ROUTES.plugins)
  }
  const { id, repository, manifest, latestVersion, error } = plugin
  const { name, version, description } = manifest
  const hasUpdate = latestVersion !== version
  const installed = { id, repository, version, latestVersion, hasUpdate, error }

  return (
    <PageContent>
      <PageHeader title={name} backHref={ROUTES.plugins} />
      <SettingGroup>
        <Box sx={{ overflowWrap: 'anywhere' }}>
          <Typography>{description}</Typography>
          <PluginDetails repository={repository} version={version} />
        </Box>
        {hasUpdate && (
          <Typography>{t('newVersion', { version: latestVersion })}</Typography>
        )}
      </SettingGroup>
      <FormActions start={<RemovePlugin name={name} installed={installed} />}>
        <UpdatePlugin name={name} installed={installed} />
      </FormActions>
    </PageContent>
  )
}

export default PluginPage
