import { Stack, Typography } from '@mui/material'
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from '@/constants/app'

const HomePage = () => (
  <Stack
    component='main'
    spacing={1}
    sx={{
      minHeight: '100dvh',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      p: 3,
    }}
  >
    <Typography
      component='h1'
      variant='h3'
      color='primary'
      sx={{ fontWeight: 600 }}
    >
      {APP_NAME}
    </Typography>
    <Typography variant='h6' component='p'>
      {APP_TAGLINE}
    </Typography>
    <Typography color='secondary'>{APP_DESCRIPTION}</Typography>
  </Stack>
)

export default HomePage
