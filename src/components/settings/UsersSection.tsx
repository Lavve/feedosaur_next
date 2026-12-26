import PeopleOutlined from '@mui/icons-material/PeopleOutlined'
import { Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'

/** For administrators. */
const UsersSection = () => {
  const t = useTranslations('users')
  return (
    <Box component='section'>
      <Typography component='h2' variant='h6'>
        {t('title')}
      </Typography>
      <Typography variant='body2' color='secondary' sx={{ mt: 0.5, mb: 2 }}>
        {t('help')}
      </Typography>
      <Button
        href={ROUTES.users}
        variant='outlined'
        startIcon={<PeopleOutlined />}
      >
        {t('manage')}
      </Button>
    </Box>
  )
}

export default UsersSection
