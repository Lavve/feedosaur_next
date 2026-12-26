import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import type { Metadata } from 'next'
import '@fontsource-variable/ibm-plex-sans/wght.css'
import '@/css/globals.css'
import { APP_DESCRIPTION, APP_NAME } from '@/constants/app'
import { DEFAULT_THEME_MODE } from '@/constants/theme'
import AppProviders from '@/providers/AppProviders'
import type { ChildrenProps } from '@/types/components'

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  robots: { index: false, follow: false },
}

const RootLayout = ({ children }: ChildrenProps) => (
  // The color scheme script changes <html> before React starts
  <html lang='en' suppressHydrationWarning>
    <body>
      <InitColorSchemeScript
        attribute='data'
        defaultMode={DEFAULT_THEME_MODE}
      />
      <AppRouterCacheProvider>
        <AppProviders>{children}</AppProviders>
      </AppRouterCacheProvider>
    </body>
  </html>
)

export default RootLayout
