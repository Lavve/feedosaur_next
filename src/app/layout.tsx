import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import '@/css/fonts.css'
import '@/css/globals.css'
import '@/css/articleText.css'
import OfflineCleaner from '@/components/offline/OfflineCleaner'
import { APP_NAME } from '@/constants/app'
import { DARK_COLORS, LIGHT_COLORS } from '@/constants/theme'
import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import { getCurrentUser } from '@/lib/auth/session'
import { isFeatureOn } from '@/lib/db/features'
import { getUserSettings } from '@/lib/db/userSettings'
import { getMessagePlace } from '@/lib/theme/getMessagePlace'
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
  viewportFit: 'cover',
})

const RootLayout = async ({ children }: ChildrenProps) => {
  const user = await getCurrentUser()
  const { themeMode, primaryColor, font, corners, hasPullToRefresh } =
    await getSettings()
  const canPull = hasPullToRefresh && isFeatureOn('pullToRefresh')

  return (
    // The color scheme script changes <html> before React starts
    <html
      lang={await getLocale()}
      style={{
        ...getTextSizeStyle(await getTextSize()),
        overscrollBehaviorY: canPull ? undefined : 'contain',
      }}
      suppressHydrationWarning
    >
      {/* Safari on iPhone does not look at overscroll-behavior */}
      <body style={{ overflow: canPull ? undefined : 'hidden' }}>
        <InitColorSchemeScript
          attribute='data'
          defaultMode={themeMode}
          // Never written, since the account remembers the mode
          modeStorageKey='unused'
        />
        <AppRouterCacheProvider>
          <NextIntlClientProvider>
            <AppProviders
              key={user?.id ?? 'visitor'}
              initialAppearance={{ themeMode, primaryColor, font, corners }}
              initialMessagePlace={await getMessagePlace()}
            >
              {!user && <OfflineCleaner />}
              {children}
            </AppProviders>
          </NextIntlClientProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}

export default RootLayout
