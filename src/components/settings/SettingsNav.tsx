'use client'

import { Link } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import SideNav from '@/components/layout/SideNav'
import { RELEASES_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import type { SettingsNavProps } from '@/types/components'

const SettingsNav = ({ groups, version, startsNarrow }: SettingsNavProps) => {
  const t = useTranslations('settings')
  const pathname = usePathname()
  const isStart = pathname === ROUTES.settings

  return (
    <SideNav
      id='settings'
      title={t('title')}
      groups={groups}
      current={isStart ? ROUTES.appearance : pathname}
      startsNarrow={startsNarrow}
      isOnPhones={isStart}
      footer={
        version && (
          <Link
            href={RELEASES_URL}
            target='_blank'
            rel='noopener noreferrer'
            underline='hover'
            variant='caption'
            color='secondary'
            sx={{ mt: 'auto', px: 1, py: 2, textAlign: 'center' }}
          >
            {t('version', { version })}
          </Link>
        )
      }
    />
  )
}

export default SettingsNav
