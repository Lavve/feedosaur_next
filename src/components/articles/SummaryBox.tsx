import { AutoAwesomeOutlined } from '@mui/icons-material'
import { Box, Skeleton, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { SummaryBoxProps } from '@/types/components'

const SummaryBox = ({ summary }: SummaryBoxProps) => {
  const t = useTranslations('articles')

  return (
    <Box
      role='status'
      sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}
    >
      <Typography
        variant='body2'
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 1,
          fontWeight: 600,
        }}
      >
        <AutoAwesomeOutlined color='primary' sx={{ fontSize: '1.25rem' }} />
        {t(summary === 'loading' ? 'summarizing' : 'summary')}
      </Typography>
      {summary === 'loading' ? (
        <>
          <Skeleton />
          <Skeleton />
          <Skeleton width='60%' />
        </>
      ) : (
        <>
          <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
            {summary.text}
          </Typography>
          {summary.isPartial && (
            <Typography variant='body2' color='secondary' sx={{ mt: 1 }}>
              {t('summaryPartial')}
            </Typography>
          )}
        </>
      )}
    </Box>
  )
}

export default SummaryBox
