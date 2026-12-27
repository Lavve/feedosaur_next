import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp'
import { Box, Fab } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { ArticleStepButtonsProps } from '@/types/components'

const ArticleStepButtons = ({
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
        display: 'none',
        '@media (pointer: coarse)': { display: 'block' },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: 16,
          bottom: 16,
          display: 'flex',
          gap: 1,
          '& .MuiFab-root, & .MuiFab-root:hover': {
            color: 'primary.onContainer',
            backgroundColor: 'primary.container',
          },
          '& .MuiFab-root.Mui-disabled': { color: 'action.disabled' },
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
  )
}

export default ArticleStepButtons
