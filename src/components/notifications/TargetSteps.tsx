import { FormatListNumberedOutlined } from '@mui/icons-material'
import { Box, Link, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import SettingGroup from '@/components/settings/SettingGroup'
import { TARGET_LINKS, TARGET_STEPS } from '@/constants/notifications'
import type { TargetKindProps } from '@/types/components'

const renderLink = (href: string) => (text: ReactNode) => (
  <Link href={href} target='_blank' rel='noopener noreferrer'>
    {text}
  </Link>
)

const LINKS = {
  android: renderLink(TARGET_LINKS.android),
  iphone: renderLink(TARGET_LINKS.iphone),
  botfather: renderLink(TARGET_LINKS.botfather),
  slack: renderLink(TARGET_LINKS.slack),
  fields: renderLink(TARGET_LINKS.fields),
}

const TargetSteps = ({ kind }: TargetKindProps) => {
  const t = useTranslations('notifications.steps')

  return (
    <SettingGroup icon={<FormatListNumberedOutlined />} title={t('title')}>
      <Box component='ol' sx={{ m: 0, pl: 2.5 }}>
        {TARGET_STEPS.map(step => (
          <Typography
            key={step}
            component='li'
            variant='body2'
            sx={{ mb: 0.5 }}
          >
            {t.rich(`${kind}.${step}`, LINKS)}
          </Typography>
        ))}
      </Box>
    </SettingGroup>
  )
}

export default TargetSteps
