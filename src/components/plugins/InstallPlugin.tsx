import { Alert, Box, Button, Paper, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import PluginDetails from '@/components/plugins/PluginDetails'
import { useInstallPlugin } from '@/hooks/plugins/useInstallPlugin'
import type { InstallPluginProps } from '@/types/components'

const InstallPlugin = ({ preview }: InstallPluginProps) => {
  const t = useTranslations('plugins')
  const { repository, manifest } = preview
  const { install, isPending } = useInstallPlugin(preview)

  return (
    <Paper
      variant='outlined'
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2 }}
    >
      <Box sx={{ overflowWrap: 'anywhere' }}>
        <Typography component='h2' variant='h6'>
          {manifest.name}
        </Typography>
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
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('install')}
      </Button>
    </Paper>
  )
}

export default InstallPlugin
