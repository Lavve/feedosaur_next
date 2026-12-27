import AutoDeleteOutlined from '@mui/icons-material/AutoDeleteOutlined'
import ExtensionOutlined from '@mui/icons-material/ExtensionOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import PaletteOutlined from '@mui/icons-material/PaletteOutlined'
import PeopleOutlined from '@mui/icons-material/PeopleOutlined'
import PersonOutlined from '@mui/icons-material/PersonOutlined'
import SystemUpdateAlt from '@mui/icons-material/SystemUpdateAlt'
import { Box } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import SettingsNav from '@/components/settings/SettingsNav'
import { ROUTES } from '@/constants/routes'
import { FONTS } from '@/constants/theme'
import { APP_VERSION } from '@/constants/version'
import { requireUser } from '@/lib/auth/session'
import { getAvailableUpdate } from '@/lib/db/appUpdates'
import { getCleanupSettings } from '@/lib/db/cleanup'
import { getActivePlugins } from '@/lib/db/plugins'
import { getUserSettings } from '@/lib/db/userSettings'
import { countUsers } from '@/lib/db/users'
import type { ChildrenProps } from '@/types/components'
import type { SettingsGroup } from '@/types/settingsNav'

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

  const personal: SettingsGroup = {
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
  const server: SettingsGroup = {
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
          : tUpdates('installed', { version: APP_VERSION }),
        icon: <SystemUpdateAlt />,
        hasDot: newVersion !== null,
      },
    ],
  }

  return (
    <Box sx={{ display: { md: 'flex' }, height: { xs: '100%', md: 'auto' } }}>
      <SettingsNav
        groups={user.role === 'admin' ? [personal, server] : [personal]}
        version={user.role === 'admin' ? null : APP_VERSION}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
    </Box>
  )
}

export default SettingsLayout
