import { Done } from '@mui/icons-material'
import {
  Box,
  FormControlLabel,
  List,
  ListItem,
  Radio,
  Stack,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import type { FeedCandidateOptionProps } from '@/types/components'

const FeedCandidateOption = ({
  candidate,
  isOnly,
}: FeedCandidateOptionProps) => {
  const t = useTranslations('feeds')
  const { url, title, latestTitles, articleCount, isSubscribed } = candidate

  return (
    <Box
      sx={{
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
        '&:first-of-type': { pt: 0 },
        '&:last-of-type': { pb: 0, borderBottom: 0 },
      }}
    >
      <FormControlLabel
        value={url}
        disabled={isSubscribed}
        control={
          <Radio sx={{ display: isOnly ? 'none' : undefined, mt: -1 }} />
        }
        sx={{ alignItems: 'flex-start', m: 0, width: '100%', flexShrink: 0 }}
        slotProps={{ typography: { component: 'div', sx: { width: '100%' } } }}
        label={
          <Stack spacing={0.5} sx={{ width: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                gap: 1,
                justifyContent: 'space-between',
              }}
            >
              <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
              {isSubscribed && (
                <Done sx={{ color: 'success.main', fontSize: 20 }} />
              )}
            </Box>
            <Typography
              variant='body2'
              color='secondary'
              sx={{ overflowWrap: 'anywhere' }}
            >
              {isSubscribed
                ? null
                : t('candidateInfo', { url, count: articleCount })}
            </Typography>
            {latestTitles.length > 0 && (
              <List dense sx={{ pl: 0, pt: 0, pb: 0 }}>
                {latestTitles.map(latest => (
                  <ListItem key={latest}>
                    <Typography variant='body2' color='secondary'>
                      {' '}
                      · &nbsp; {latest}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            )}
          </Stack>
        }
      />
    </Box>
  )
}

export default memo(FeedCandidateOption)
