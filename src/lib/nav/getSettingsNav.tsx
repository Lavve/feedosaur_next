import {
  AutoDeleteOutlined,
  CodeOutlined,
  ExtensionOutlined,
  InsightsOutlined,
  MenuBookOutlined,
  NotificationsOutlined,
  PaletteOutlined,
  PeopleOutlined,
  PersonOutlined,
  SystemUpdateAlt,
} from '@mui/icons-material'
import { getTranslations } from 'next-intl/server'
import { cache } from 'react'
import { RELEASES_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { FONTS } from '@/constants/theme'
import { APP_VERSION } from '@/constants/version'
import { countApiKeys } from '@/lib/db/apiKeys'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import { getCleanupSettings } from '@/lib/db/cleanup'
import { countActiveTargets } from '@/lib/db/notificationTargets'
import { countActiveTemplates } from '@/lib/db/notificationTemplates'
import { getActivePlugins } from '@/lib/db/plugins'
import { getUserSettings } from '@/lib/db/userSettings'
import { countUsers } from '@/lib/db/users'
import { getVersionText } from '@/lib/updates/getVersionText'
import type { User } from '@/types/auth'
import type { SideNavContent, SideNavGroup } from '@/types/sideNav'

/** Shown in the main menu on phones, and at the side on wide screens. */
export const getSettingsNav = cache(
  async (user: User): Promise<SideNavContent> => {
    const t = await getTranslations('settings')
    const tApiKeys = await getTranslations('apiKeys')
    const tNotifications = await getTranslations('notifications')
    const tUsers = await getTranslations('users')
    const tPlugins = await getTranslations('plugins')
    const tStatistics = await getTranslations('statistics')
    const tUpdates = await getTranslations('updates')
    const isAdmin = user.role === 'admin'
    const newVersion = getAvailableUpdate()
    const { themeMode, primaryColor, font } = getUserSettings(user.id)
    const { readDays, unreadDays } = getCleanupSettings()
    const getDaysText = (days: number | null) =>
      days === null ? t('never') : t('days', { count: days })

    const personal: SideNavGroup = {
      title: null,
      items: [
        {
          href: ROUTES.appearance,
          label: t('appearance'),
          text: t('appearanceSummary', {
            mode: themeMode,
            color: t(`colors.${primaryColor}`),
            font: FONTS[font].name,
          }),
          icon: <PaletteOutlined />,
        },
        {
          href: ROUTES.reading,
          label: t('reading'),
          text: t('readingSummary'),
          icon: <MenuBookOutlined />,
        },
        {
          href: ROUTES.notifications,
          label: tNotifications('title'),
          text: tNotifications('summary', {
            targets: countActiveTargets(user.id),
            templates: countActiveTemplates(user.id, user.role),
          }),
          icon: <NotificationsOutlined />,
        },
        {
          href: ROUTES.apiKeys,
          label: tApiKeys('title'),
          text: tApiKeys('count', { count: countApiKeys(user.id) }),
          icon: <CodeOutlined />,
        },
        {
          href: ROUTES.profile,
          label: user.name,
          text: t('profileSummary'),
          icon: <PersonOutlined />,
        },
      ],
    }
    const server: SideNavGroup = {
      title: t('server'),
      items: [
        {
          href: ROUTES.users,
          label: tUsers('title'),
          text: tUsers('count', { count: countUsers() }),
          icon: <PeopleOutlined />,
        },
        {
          href: ROUTES.plugins,
          label: tPlugins('title'),
          text: tPlugins('activeCount', { count: getActivePlugins().length }),
          icon: <ExtensionOutlined />,
        },
        {
          href: ROUTES.statistics,
          label: tStatistics('title'),
          text: tStatistics('summary'),
          icon: <InsightsOutlined />,
        },
        {
          href: ROUTES.cleanup,
          label: t('cleanup'),
          text: t('cleanupSummary', {
            read: getDaysText(readDays),
            unread: getDaysText(unreadDays),
          }),
          icon: <AutoDeleteOutlined />,
        },
        {
          href: ROUTES.updates,
          label: tUpdates('title'),
          text: newVersion
            ? tUpdates('newVersion', { version: newVersion })
            : await getVersionText(),
          icon: <SystemUpdateAlt />,
          hasDot: newVersion !== null,
        },
      ],
    }

    return {
      title: t('title'),
      hasSignOut: true,
      groups: isAdmin ? [personal, server] : [personal],
      link: isAdmin
        ? undefined
        : { href: RELEASES_URL, label: t('version', { version: APP_VERSION }) },
    }
  }
)
