import { Box, Skeleton } from '@mui/material'

const ROWS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

const ArticleListSkeleton = () => (
  <Box sx={{ maxWidth: 800, mx: 'auto', px: 2, pt: 9 }}>
    {ROWS.map(row => (
      <Box key={row} sx={{ py: 1.5 }}>
        <Skeleton width='80%' height={26} />
        <Skeleton width='35%' height={20} />
      </Box>
    ))}
  </Box>
)

export default ArticleListSkeleton
