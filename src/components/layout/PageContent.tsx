import { Stack } from '@mui/material'
import type { ChildrenProps } from '@/types/components'

const PageContent = ({ children }: ChildrenProps) => (
  <Stack spacing={2} sx={{ maxWidth: 720, mx: 'auto', p: 2, pb: 4 }}>
    {children}
  </Stack>
)

export default PageContent
