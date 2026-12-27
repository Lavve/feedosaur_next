import { Box } from '@mui/material'
import AppearancePage from '@/components/settings/AppearancePage'
import { createPageTitle } from '@/i18n/pageTitle'

export const generateMetadata = createPageTitle('settings.title')

const SettingsPage = () => (
  <Box sx={{ display: { xs: 'none', md: 'block' } }}>
    <AppearancePage />
  </Box>
)

export default SettingsPage
