import type { MetadataRoute } from 'next'
import { getTranslations } from 'next-intl/server'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { DARK_COLORS } from '@/constants/theme'

const manifest = async (): Promise<MetadataRoute.Manifest> => {
  const t = await getTranslations('app')
  return {
    id: ROUTES.home,
    name: APP_NAME,
    short_name: APP_NAME,
    description: t('description'),
    start_url: ROUTES.home,
    scope: ROUTES.home,
    display: 'standalone',
    background_color: DARK_COLORS.BACKGROUND,
    theme_color: DARK_COLORS.BACKGROUND,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-1024.png', sizes: '1024x1024', type: 'image/png' },
      {
        src: '/icons/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/monochrome-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'monochrome',
      },
    ],
    share_target: {
      action: ROUTES.addFeed,
      method: 'get',
      enctype: 'application/x-www-form-urlencoded',
      params: { title: 'title', text: 'text', url: 'url' },
    },
  }
}

export default manifest
