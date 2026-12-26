import { Stack, Typography } from '@mui/material'
import SignOutButton from '@/components/auth/SignOutButton'
import { APP_NAME } from '@/constants/app'
import { requireUser } from '@/lib/auth/session'

const HomePage = async () => {
  const user = await requireUser()
  return (
    <Stack
      component='main'
      spacing={2}
      sx={{
        minHeight: '100dvh',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: 3,
      }}
    >
      <Typography component='h1' variant='h4' color='primary'>
        {APP_NAME}
      </Typography>
      <Typography>Signed in as {user.name}</Typography>
      <Typography color='secondary'>Nothing to eat yet.</Typography>
      <SignOutButton />
    </Stack>
  )
}

export default HomePage
