import { Box, Typography } from '@mui/material'
import type { ReleaseNotesListProps } from '@/types/components'

const ReleaseNotesList = ({ title, items }: ReleaseNotesListProps) =>
  items.length > 0 && (
    <div>
      <Typography component='h3' sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
      {/* The notes are only written in English */}
      <Box component='ul' lang='en' sx={{ m: 0, mt: 0.5, pl: 2.5 }}>
        {items.map(item => (
          <Typography
            key={item}
            component='li'
            variant='body2'
            color='secondary'
            sx={{ py: 0.25 }}
          >
            {item}
          </Typography>
        ))}
      </Box>
    </div>
  )

export default ReleaseNotesList
