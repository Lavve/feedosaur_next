import { Alert, Box, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import PluginDetails from '@/components/plugins/PluginDetails'
import { ROUTES } from '@/constants/routes'
import type { InstalledPluginProps } from '@/types/components'

/** What a plugin from another repository has below its description. */
const InstalledPluginStatus = ({ name, installed }: InstalledPluginProps) => {
  const t = useTranslations('plugins')
  const { id, repository, version, hasUpdate, error } = installed
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <PluginDetails repository={repository} version={version} />
        </Box>
        <Button
          href={ROUTES.plugin(id)}
          size='small'
          aria-label={t(hasUpdate ? 'updateNamed' : 'manageNamed', { name })}
        >
          {t(hasUpdate ? 'update' : 'manage')}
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
