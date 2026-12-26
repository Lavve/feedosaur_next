import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import Logo from '@/components/ui/Logo'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'

const EmptyFeeds = () => {
  const t = useTranslations('feeds')
  return (
    <Stack
      spacing={2}
      sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}
    >
      <Logo sx={{ fontSize: 96, opacity: 0.6 }} />
      <Typography variant='h6' component='p'>
        {t('emptyTitle')}
      </Typography>
      <Typography color='secondary'>{t('emptyText')}</Typography>
      <Stack direction='row' spacing={1}>
        <Button component={NextLink} href={ROUTES.addFeed} variant='contained'>
          {t('addFeed')}
        </Button>
        <Button component={NextLink} href={ROUTES.importFeeds}>
          {t('import')}
        </Button>
      </Stack>
    </Stack>
  )
}

export default EmptyFeeds
