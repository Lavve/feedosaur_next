import { Box, Stack } from '@mui/material'
import { TWO_COLUMNS } from '@/constants/layout'
import type { PageContentProps } from '@/types/components'

const PageContent = ({ hasColumns = false, children }: PageContentProps) => (
  <Box sx={{ containerType: hasColumns ? 'inline-size' : undefined }}>
    <Stack
      spacing={2}
      sx={{
        maxWidth: hasColumns ? '100%' : 720,
        mx: 'auto',
        p: 2,
        pb: 4,
        '&:has([data-add-button])': { pb: 11 },
        '&:has([data-form-actions])': { pb: 0 },
        ...(hasColumns && { [TWO_COLUMNS]: { maxWidth: 1200 } }),
      }}
    >
      {children}
    </Stack>
  </Box>
)

export default PageContent
