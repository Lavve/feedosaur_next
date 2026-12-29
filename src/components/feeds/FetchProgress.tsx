import { Box, LinearProgress } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useSyncExternalStore } from 'react'
import FetchingText from '@/components/feeds/FetchingText'
import { fetchProgress } from '@/utils/fetchProgress'

const SCREEN_READER_ONLY = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
}

const FetchProgress = () => {
  const t = useTranslations('feeds')
  const { done, total } = useSyncExternalStore(
    fetchProgress.subscribe,
    fetchProgress.get,
    fetchProgress.get
  )

  return (
    <>
      <Box component='span' sx={SCREEN_READER_ONLY}>
        {t('fetchingAll')}
      </Box>
      <div aria-hidden>
        <FetchingText text={t('fetchingProgress', { done, total })} />
        <LinearProgress
          variant='determinate'
          value={total > 0 ? (done / total) * 100 : 0}
          color='inherit'
          sx={theme => ({
            position: 'absolute',
            insetInline: 16,
            bottom: 6,
            height: 3,
            borderRadius: 1,
            // The message is dark in both themes
            '& .MuiLinearProgress-bar': {
              backgroundColor: 'primary.main',
              ...theme.applyStyles('light', {
                backgroundColor: 'primary.container',
              }),
            },
          })}
        />
      </div>
    </>
  )
}

export default FetchProgress
