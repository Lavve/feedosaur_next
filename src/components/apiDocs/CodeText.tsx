import { Box } from '@mui/material'
import type { CodeTextProps } from '@/types/components'

/** What is between backticks becomes code. */
const CodeText = ({ text }: CodeTextProps) =>
  text.split('`').map((part, index) =>
    index % 2 === 1 ? (
      <Box
        // biome-ignore lint/suspicious/noArrayIndexKey: the parts never move
        key={index}
        component='code'
        sx={{ color: 'text.primary', overflowWrap: 'anywhere' }}
      >
        {part}
      </Box>
    ) : (
      part
    )
  )

export default CodeText
