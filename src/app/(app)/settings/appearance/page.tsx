import AppearancePage from '@/components/settings/AppearancePage'
import { createPageTitle } from '@/i18n/pageTitle'

export const generateMetadata = createPageTitle('settings.appearance')

const AppearanceSettingsPage = () => <AppearancePage />

export default AppearanceSettingsPage
