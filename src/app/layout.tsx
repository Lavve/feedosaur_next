import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import '@/css/fonts.css'
import '@/css/globals.css'
import '@/css/articleText.css'
import { APP_NAME } from '@/constants/app'
import { DARK_COLORS, LIGHT_COLORS } from '@/constants/theme'
import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import { getCurrentUser } from '@/lib/auth/session'
import { getUserSettings } from '@/lib/db/userSettings'
import { getTextSize } from '@/lib/theme/getTextSize'
import AppProviders from '@/providers/AppProviders'
import type { ChildrenProps } from '@/types/components'
import { getTextSizeStyle } from '@/utils/textSize'

const THEME_COLORS = {
  dark: DARK_COLORS.BACKGROUND,
  light: LIGHT_COLORS.BACKGROUND,
  system: [
    { media: '(prefers-color-scheme: dark)', color: DARK_COLORS.BACKGROUND },
    { media: '(prefers-color-scheme: light)', color: LIGHT_COLORS.BACKGROUND },
  ],
}

/** The defaults before anyone has signed in. */
const getSettings = async () => {
  const user = await getCurrentUser()
  return user ? getUserSettings(user.id) : DEFAULT_USER_SETTINGS
}

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('app')
  return {
    title: APP_NAME,
    applicationName: APP_NAME,
    description: t('description'),
    robots: { index: false, follow: false },
  }
}

export const generateViewport = async (): Promise<Viewport> => ({
  themeColor: THEME_COLORS[(await getSettings()).themeMode],
  // Lets the app use the whole screen; the menu leaves room for the system bar
  viewportFit: 'cover',
})

const RootLayout = async ({ children }: ChildrenProps) => {
  const user = await getCurrentUser()
  const { themeMode, primaryColor, font } = await getSettings()
  return (
    // The color scheme script changes <html> before React starts
    <html
      lang={await getLocale()}
      style={getTextSizeStyle(await getTextSize())}
      suppressHydrationWarning
    >
      <body>
        <InitColorSchemeScript
          attribute='data'
          defaultMode={themeMode}
          // Never written, since the account remembers the mode
          modeStorageKey='unused'
        />
        <AppRouterCacheProvider>
          <NextIntlClientProvider>
            {/* Starts again with the settings of whoever signs in */}
            <AppProviders
              key={user?.id ?? 'visitor'}
              initialAppearance={{ themeMode, primaryColor, font }}
            >
              {children}
            </AppProviders>
          </NextIntlClientProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}

export default RootLayout
