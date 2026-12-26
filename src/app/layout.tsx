import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import '@fontsource-variable/ibm-plex-sans/wght.css'
import '@/css/globals.css'
import '@/css/articleText.css'
import { APP_NAME } from '@/constants/app'
import { DARK_COLORS, DEFAULT_THEME_MODE } from '@/constants/theme'
import AppProviders from '@/providers/AppProviders'
import type { ChildrenProps } from '@/types/components'

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('app')
  return {
    title: APP_NAME,
    applicationName: APP_NAME,
    description: t('description'),
    robots: { index: false, follow: false },
  }
}

export const viewport: Viewport = {
  themeColor: DARK_COLORS.BACKGROUND,
  // Lets the app use the whole screen; the menu leaves room for the system bar
  viewportFit: 'cover',
}

const RootLayout = async ({ children }: ChildrenProps) => (
  // The color scheme script changes <html> before React starts
  <html lang={await getLocale()} suppressHydrationWarning>
    <body>
      <InitColorSchemeScript
        attribute='data'
        defaultMode={DEFAULT_THEME_MODE}
      />
      <AppRouterCacheProvider>
        <NextIntlClientProvider>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </AppRouterCacheProvider>
    </body>
  </html>
)

export default RootLayout
