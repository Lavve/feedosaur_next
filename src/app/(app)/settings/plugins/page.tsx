import { List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PluginRow from '@/components/plugins/PluginRow'
import AddButton from '@/components/ui/AddButton'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getManagedPlugins } from '@/lib/plugins/getManagedPlugins'

export const generateMetadata = createPageTitle('plugins.title')

const PluginsPage = async () => {
  await requireAdmin()
  const t = await getTranslations('plugins')
  const plugins = await getManagedPlugins()

  return (
    <PageContent>
      <PageHeader title={t('title')}>
        <AddButton href={ROUTES.addPlugin} label={t('addTitle')} />
      </PageHeader>
      <Typography variant='body2' color='secondary'>
        {t('help')}
      </Typography>
      <List disablePadding>
        {plugins.map(plugin => (
          <PluginRow key={plugin.id} plugin={plugin} />
        ))}
      </List>
    </PageContent>
  )
}

export default PluginsPage
