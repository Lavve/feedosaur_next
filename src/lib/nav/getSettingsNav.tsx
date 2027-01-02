import {
  AutoAwesomeOutlined,
  AutoDeleteOutlined,
  CodeOutlined,
  ExtensionOutlined,
  InsightsOutlined,
  MenuBookOutlined,
  PaletteOutlined,
  PeopleOutlined,
  PersonOutlined,
  SendOutlined,
  SystemUpdateAlt,
  ToggleOnOutlined,
} from '@mui/icons-material'
import { getTranslations } from 'next-intl/server'
import { cache } from 'react'
import EventsNavIcon from '@/components/events/EventsNavIcon'
import EventsNavText from '@/components/events/EventsNavText'
import { RELEASES_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { FONTS } from '@/constants/theme'
import { APP_VERSION } from '@/constants/version'
import { getSavedAi } from '@/lib/db/aiSettings'
import { countApiKeys } from '@/lib/db/apiKeys'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import { getCleanupSettings } from '@/lib/db/cleanup'
import { getFeatures } from '@/lib/db/features'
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
    const tAi = await getTranslations('ai')
    const tApiKeys = await getTranslations('apiKeys')
    const tEvents = await getTranslations('events')
    const tFeatures = await getTranslations('features')
    const tNotifications = await getTranslations('notifications')
    const tUsers = await getTranslations('users')
    const tPlugins = await getTranslations('plugins')
    const tStatistics = await getTranslations('statistics')
    const tUpdates = await getTranslations('updates')
    const isAdmin = user.role === 'admin'
    const features = getFeatures()
    const newVersion = getAvailableUpdate()
    const { themeMode, primaryColor, font } = getUserSettings(user.id)
    const { readDays, unreadDays } = getCleanupSettings()
    const getDaysText = (days: number | null) =>
      days === null ? t('never') : t('days', { count: days })

    const personal: SideNavGroup = {
      title: null,
      items: [
        {
          href: ROUTES.events,
          label: tEvents('title'),
          text: <EventsNavText />,
          icon: <EventsNavIcon />,
        },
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
        features.notifications && {
          href: ROUTES.notifications,
          label: tNotifications('title'),
          text: tNotifications('summary', {
            targets: countActiveTargets(user.id),
            templates: countActiveTemplates(user.id, user.role),
          }),
          icon: <SendOutlined />,
        },
        features.ai && {
          href: ROUTES.ai,
          label: tAi('title'),
          text: getSavedAi(user.id)?.model ?? tAi('notConnected'),
          icon: <AutoAwesomeOutlined />,
        },
        features.api && {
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
      ].filter(item => item !== false),
    }
    const server: SideNavGroup = {
      title: t('administration'),
      items: [
        {
          href: ROUTES.users,
          label: tUsers('title'),
          text: tUsers('count', { count: countUsers() }),
          icon: <PeopleOutlined />,
        },
        {
          href: ROUTES.features,
          label: tFeatures('title'),
          text: tFeatures('summary', {
            count: Object.values(features).filter(isOn => !isOn).length,
          }),
          icon: <ToggleOnOutlined />,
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
