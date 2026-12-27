import { Skeleton, Stack } from '@mui/material'

const ROWS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

const ListLoading = () => (
  <Stack spacing={1}>
    {ROWS.map(row => (
      <Skeleton key={row} variant='rounded' height={44} />
    ))}
  </Stack>
)

export default ListLoading
