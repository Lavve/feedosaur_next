import {
  AutoDeleteOutlined,
  ExtensionOutlined,
  MenuBookOutlined,
  PaletteOutlined,
  PeopleOutlined,
  PersonOutlined,
  SystemUpdateAlt,
} from '@mui/icons-material'
import { cookies } from 'next/headers'
import { getTranslations } from 'next-intl/server'
import SideNavLayout from '@/components/layout/SideNavLayout'
import SettingsNav from '@/components/settings/SettingsNav'
import { ROUTES } from '@/constants/routes'
import { NARROW_NAV_COOKIES } from '@/constants/sideNav'
import { FONTS } from '@/constants/theme'
import { APP_VERSION } from '@/constants/version'
import { requireUser } from '@/lib/auth/session'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import { getCleanupSettings } from '@/lib/db/cleanup'
import { getActivePlugins } from '@/lib/db/plugins'
import { getUserSettings } from '@/lib/db/userSettings'
import { countUsers } from '@/lib/db/users'
import { getVersionText } from '@/lib/updates/getVersionText'
import type { ChildrenProps } from '@/types/components'
import type { SideNavGroup } from '@/types/sideNav'

const SettingsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()
  const t = await getTranslations('settings')
  const tUsers = await getTranslations('users')
  const tPlugins = await getTranslations('plugins')
  const tUpdates = await getTranslations('updates')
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

  return (
    <SideNavLayout
      nav={
        <SettingsNav
          groups={user.role === 'admin' ? [personal, server] : [personal]}
          version={user.role === 'admin' ? null : APP_VERSION}
          startsNarrow={(await cookies()).has(NARROW_NAV_COOKIES.settings)}
        />
      }
    >
      {children}
    </SideNavLayout>
  )
}

export default SettingsLayout
