import { Box, Paper, Stack, Typography } from '@mui/material'
import Logo from '@/components/ui/Logo'
import type { AuthCardProps } from '@/types/components'

const AuthCard = ({ title, description, children }: AuthCardProps) => (
  <Box
    component='main'
    sx={{
      minHeight: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
    }}
  >
    <Paper
      variant='outlined'
      sx={{ width: '100%', maxWidth: 400, p: { xs: 3, sm: 4 } }}
    >
      <Stack spacing={3}>
        <Stack spacing={0.5} sx={{ textAlign: 'center' }}>
          <Logo sx={{ alignSelf: 'center', fontSize: 72 }} />
          <Typography component='h1' variant='h5' color='primary'>
            {title}
          </Typography>
          {description && (
            <Typography color='secondary'>{description}</Typography>
          )}
        </Stack>
        {children}
      </Stack>
    </Paper>
  </Box>
)

export default AuthCard
