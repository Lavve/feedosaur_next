'use client'

import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { useSettings } from '@/hooks/settings/useSettings'
import type { ReadingSettingsProps } from '@/types/components'

const ReadingSettings = (props: ReadingSettingsProps) => {
  const { settings, changeSettings } = useSettings(props.settings)
  return (
    <Box component='section'>
      <Typography component='h2' variant='h6' sx={{ mb: 1 }}>
        Reading
      </Typography>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography id='article-order'>Order of articles</Typography>
        <ToggleButtonGroup
          exclusive
          color='primary'
          aria-labelledby='article-order'
          value={settings.articleOrder}
          onChange={(_event, articleOrder) =>
            // Null when the chosen one is clicked again
            articleOrder && changeSettings({ articleOrder })
          }
        >
          <ToggleButton value='newest'>Newest first</ToggleButton>
          <ToggleButton value='oldest'>Oldest first</ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Box>
  )
}

export default ReadingSettings
