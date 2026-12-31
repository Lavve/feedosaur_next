import { ExtensionOutlined } from '@mui/icons-material'
import { Alert, Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import PluginDetails from '@/components/plugins/PluginDetails'
import SettingGroup from '@/components/settings/SettingGroup'
import { useInstallPlugin } from '@/hooks/plugins/useInstallPlugin'
import type { InstallPluginProps } from '@/types/components'

const InstallPlugin = ({ preview }: InstallPluginProps) => {
  const t = useTranslations('plugins')
  const { repository, manifest } = preview
  const { install, isPending } = useInstallPlugin(preview)

  return (
    <SettingGroup icon={<ExtensionOutlined />} title={manifest.name}>
      <Box sx={{ overflowWrap: 'anywhere' }}>
        <Typography>{manifest.description}</Typography>
        <PluginDetails repository={repository} version={manifest.version} />
      </Box>
      <Typography variant='body2'>{t('access')}</Typography>
      <Typography variant='body2'>{t('installHelp')}</Typography>
      <Alert severity='warning'>{t('disclaimer')}</Alert>
      <Button
        variant='contained'
        onClick={install}
        loading={isPending}
        sx={{ alignSelf: 'flex-end' }}
      >
        {t('install')}
      </Button>
    </SettingGroup>
  )
}

export default InstallPlugin
