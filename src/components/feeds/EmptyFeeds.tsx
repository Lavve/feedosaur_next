import { Button, Stack, Typography } from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'

const EmptyFeeds = () => (
  <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
    <Typography variant='h6' component='p'>
      Feedosaur is hungry
    </Typography>
    <Typography color='secondary'>
      Add a site, or bring your feeds from another reader.
    </Typography>
    <Stack direction='row' spacing={1}>
      <Button component={NextLink} href={ROUTES.addFeed} variant='contained'>
        Add feed
      </Button>
      <Button component={NextLink} href={ROUTES.importFeeds}>
        Import
      </Button>
    </Stack>
  </Stack>
)

export default EmptyFeeds
