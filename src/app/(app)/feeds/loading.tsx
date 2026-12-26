import { Skeleton, Stack } from '@mui/material'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'

const ROWS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

const FeedsLoading = () => (
  <PageContent>
    <PageHeader title='Feeds' />
    <Stack spacing={1}>
      {ROWS.map(row => (
        <Skeleton key={row} variant='rounded' height={44} />
      ))}
    </Stack>
  </PageContent>
)

export default FeedsLoading
