import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material'
import { Box, Fab } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { ArticleStepButtonsProps } from '@/types/components'
import type { StepButtonsPosition } from '@/types/userSettings'

const getPlace = (position: StepButtonsPosition) =>
  position === 'center'
    ? // Above the actions of the article
      { left: '50%', transform: 'translateX(-50%)', bottom: 56 }
    : {
        [position]: 16,
        bottom: 16,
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
            display: 'flex',
            gap: 1,
            ...getPlace(position),
            '& .MuiFab-root, & .MuiFab-root:hover': {
              color: 'primary.onContainer',
              backgroundColor: 'primary.container',
            },
            '& .MuiFab-root.Mui-disabled': {
              color: 'action.disabled',
              backgroundColor: 'action.disabledBackground',
            },
          }}
        >
          <Fab
            size='medium'
            aria-label={t('previous')}
            disabled={!hasPrevious}
            onClick={() => onMove(-1)}
          >
            <KeyboardArrowUp />
          </Fab>
          <Fab
            size='medium'
            aria-label={t('next')}
            disabled={!hasNext}
            onClick={() => onMove(1)}
          >
            <KeyboardArrowDown />
          </Fab>
        </Box>
      </Box>
    </Box>
  )
}

export default ArticleStepButtons
