import { Done } from '@mui/icons-material'
import { Box, FormControlLabel, Radio, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import LatestArticles from '@/components/feeds/LatestArticles'
import type { FeedCandidateOptionProps } from '@/types/components'

const FeedCandidateOption = ({
  candidate,
  isOnly,
}: FeedCandidateOptionProps) => {
  const t = useTranslations('feeds')
  const { url, title, latestArticles, articleCount, isSubscribed } = candidate
  const heading = (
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
        <Typography color='textPrimary' sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {isSubscribed && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              flexShrink: 0,
            }}
          >
            <Done sx={{ color: 'success.main', fontSize: 20 }} />
            <Typography variant='body2' color='textPrimary'>
              {t('alreadyFollowed')}
            </Typography>
          </Box>
        )}
      </Box>
      <Typography
        variant='body2'
        color='secondary'
        sx={{ overflowWrap: 'anywhere' }}
      >
        {isSubscribed
          ? null
          : t('candidateInfo', {
              url: url.replace(/^https?:\/\//, ''),
              count: articleCount,
            })}
      </Typography>
    </Stack>
  )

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
      {isOnly ? (
        heading
      ) : (
        <FormControlLabel
          value={url}
          disabled={isSubscribed}
          control={<Radio sx={{ mt: -1 }} />}
          sx={{ alignItems: 'flex-start', m: 0, width: '100%', flexShrink: 0 }}
          slotProps={{
            typography: { component: 'div', sx: { width: '100%' } },
          }}
          label={heading}
        />
      )}
      {latestArticles.length > 0 && (
        // As wide as the radio button, so that it is in line with the name
        <Box sx={{ pl: isOnly ? 0 : 5.25 }}>
          <LatestArticles articles={latestArticles} />
        </Box>
      )}
    </Box>
  )
}

export default memo(FeedCandidateOption)
