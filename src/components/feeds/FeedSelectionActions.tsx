import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import FormActions from '@/components/ui/FormActions'
import type { FeedSelectionActionsProps } from '@/types/components'

const FeedSelectionActions = ({
  hasChosen,
  canPause,
  canResume,
  onRemove,
  onMove,
  onPause,
  onResume,
}: FeedSelectionActionsProps) => {
  const t = useTranslations('feeds')

  return (
    <FormActions
      start={
        <Button
          color='error'
          variant='outlined'
          disabled={!hasChosen}
          onClick={onRemove}
        >
          {t('unsubscribe')}
        </Button>
      }
    >
      <Button variant='outlined' disabled={!hasChosen} onClick={onMove}>
        {t('moveMany')}
      </Button>
      <Button variant='outlined' disabled={!canPause} onClick={onPause}>
        {t('pause')}
      </Button>
      <Button variant='outlined' disabled={!canResume} onClick={onResume}>
        {t('resume')}
      </Button>
    </FormActions>
  )
}

export default FeedSelectionActions
