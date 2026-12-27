import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import Logo from '@/components/ui/Logo'
import { ROUTES } from '@/constants/routes'

const NotFound = () => {
  const t = useTranslations('notFound')

  return (
    <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center', p: 8 }}>
      {/* It has fallen over */}
      <Logo sx={{ fontSize: 96, opacity: 0.6, transform: 'rotate(100deg)' }} />
      <Typography variant='h6' component='h1'>
        {t('title')}
      </Typography>
      <Typography color='secondary'>{t('text')}</Typography>
      <Button href={ROUTES.home} variant='contained'>
        {t('back')}
      </Button>
    </Stack>
  )
}

export default NotFound
