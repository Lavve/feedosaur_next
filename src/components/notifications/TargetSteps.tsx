import { Box, Link, Paper, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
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
    <Paper component='section' variant='outlined' sx={{ p: 2 }}>
      <Typography component='h2' sx={{ fontWeight: 600 }}>
        {t('title')}
      </Typography>
      <Box component='ol' sx={{ m: 0, mt: 1, pl: 2.5 }}>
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
    </Paper>
  )
}

export default TargetSteps
