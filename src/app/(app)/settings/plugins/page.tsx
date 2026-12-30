import { GitHub, Inventory2Outlined } from '@mui/icons-material'
import { List, Stack, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PluginRow from '@/components/plugins/PluginRow'
import SettingGroup from '@/components/settings/SettingGroup'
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
  const groups = [
    {
      icon: <Inventory2Outlined />,
      title: t('included'),
      plugins: plugins.filter(plugin => !plugin.installed),
    },
    {
      icon: <GitHub />,
      title: t('installed'),
      plugins: plugins.filter(plugin => plugin.installed),
    },
  ].filter(group => group.plugins.length > 0)

  return (
    <PageContent>
      <PageHeader title={t('title')}>
        <AddButton href={ROUTES.addPlugin} label={t('addTitle')} />
      </PageHeader>
      <Typography variant='body2' color='secondary'>
        {t('help')}
      </Typography>
      <Stack sx={{ gap: 4 }}>
        {groups.map(group => (
          <SettingGroup key={group.title} icon={group.icon} title={group.title}>
            <List disablePadding>
              {group.plugins.map(plugin => (
                <PluginRow key={plugin.id} plugin={plugin} />
              ))}
            </List>
          </SettingGroup>
        ))}
      </Stack>
    </PageContent>
  )
}

export default PluginsPage
