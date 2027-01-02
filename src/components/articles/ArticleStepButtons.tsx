import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material'
import { Box, Fab, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { ArticleStepButtonsProps } from '@/types/components'
import type { StepButtonsPosition } from '@/types/userSettings'

const getPlace = (position: StepButtonsPosition) =>
  position === 'center'
    ? { left: '50%', transform: 'translateX(-50%)' }
    : {
        [position]: 16,
        '@container (min-width: 960px)': {
          [position]: 'auto',
          [position === 'right' ? 'left' : 'right']: 'calc(100% + 16px)',
          flexDirection: 'column',
        },
      }

const ArticleStepButtons = ({
  position,
  isTouchOnly,
  hasPrevious,
  hasNext,
  onMove,
}: ArticleStepButtonsProps) => {
  const t = useTranslations('shortcuts')

  return (
    <Box
      sx={{
        position: 'sticky',
        bottom: 0,
        height: 0,
        zIndex: 1,
        containerType: 'inline-size',
        display: isTouchOnly ? 'none' : 'block',
        '@media (pointer: coarse)': { display: 'block' },
      }}
    >
      <Box sx={{ position: 'relative', maxWidth: 800, mx: 'auto' }}>
        <Box
          sx={{
            position: 'absolute',
            bottom: 16,
            display: 'flex',
            gap: 1,
            ...getPlace(position),
          }}
        >
          <Tooltip title={hasPrevious ? t('previous') : ''}>
            <Fab
              size='medium'
              aria-label={t('previous')}
              disabled={!hasPrevious}
              onClick={() => onMove(-1)}
            >
              <KeyboardArrowUp />
            </Fab>
          </Tooltip>
          <Tooltip title={hasNext ? t('next') : ''}>
            <Fab
              size='medium'
              aria-label={t('next')}
              disabled={!hasNext}
              onClick={() => onMove(1)}
            >
              <KeyboardArrowDown />
            </Fab>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  )
}

export default ArticleStepButtons
