import { Box, Button } from '@mui/material'
import type { NewArticlesButtonProps } from '@/types/components'

/** The list never changes by itself while someone is reading. */
const NewArticlesButton = ({ count, onClick }: NewArticlesButtonProps) => (
  <Box role='status' sx={{ textAlign: 'center' }}>
    {count > 0 && (
      <Button onClick={onClick} variant='contained' sx={{ my: 1 }}>
        {count} new {count === 1 ? 'article' : 'articles'}
      </Button>
    )}
  </Box>
)

export default NewArticlesButton
