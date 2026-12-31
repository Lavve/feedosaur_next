import { Alert, Box, Button, Chip } from '@mui/material'
import { useTranslations } from 'next-intl'
import PluginDetails from '@/components/plugins/PluginDetails'
import { ROUTES } from '@/constants/routes'
import type { InstalledPluginProps } from '@/types/components'

const InstalledPluginStatus = ({ name, installed }: InstalledPluginProps) => {
  const t = useTranslations('plugins')
  const { id, repository, version, hasUpdate, error } = installed

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <PluginDetails repository={repository} version={version} />
        </Box>
        {hasUpdate && (
          <Chip label={t('hasUpdate')} color='primary' size='small' />
        )}
        <Button
          href={ROUTES.plugin(id)}
          variant='outlined'
          aria-label={t('manageNamed', { name })}
        >
          {t('manage')}
        </Button>
      </Box>
      {error && (
        <Alert severity='error' sx={{ mt: 1, overflowWrap: 'anywhere' }}>
          {t('turnedOff', { error })}
        </Alert>
      )}
    </>
  )
}

export default InstalledPluginStatus
