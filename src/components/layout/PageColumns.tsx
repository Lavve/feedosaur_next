import { Box, Stack } from '@mui/material'
import { TWO_COLUMNS } from '@/constants/layout'
import type { PageColumnsProps } from '@/types/components'

/** Side by side where there is room, or else the left one above the right one. */
const PageColumns = ({
  left,
  right,
  isRightSticky = false,
}: PageColumnsProps) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      alignItems: 'start',
      gap: 2,
      [TWO_COLUMNS]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    }}
  >
    <Stack spacing={2}>{left}</Stack>
    <Stack
      spacing={2}
      sx={
        isRightSticky
          ? { [TWO_COLUMNS]: { position: 'sticky', top: 16 } }
          : undefined
      }
    >
      {right}
    </Stack>
  </Box>
)

export default PageColumns
