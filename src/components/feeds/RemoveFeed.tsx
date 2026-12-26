'use client'

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRemoveFeed } from '@/hooks/feeds/useRemoveFeed'
import type { RemoveFeedProps } from '@/types/components'

const RemoveFeed = ({ feed }: RemoveFeedProps) => {
  const t = useTranslations('feeds')
  const tCommon = useTranslations('common')
  const { isAsking, isPending, ask, cancel, remove } = useRemoveFeed(feed.id)
  return (
    <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
      <Button color='error' variant='outlined' onClick={ask}>
        {t('unsubscribe')}
      </Button>
      <Dialog open={isAsking} onClose={cancel} aria-labelledby='remove-feed'>
        <DialogTitle id='remove-feed'>
          {t('unsubscribeTitle', { title: feed.customTitle ?? feed.feedTitle })}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>{t('unsubscribeText')}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancel}>{tCommon('cancel')}</Button>
          <Button
            color='error'
            variant='contained'
            onClick={remove}
            loading={isPending}
          >
            {t('unsubscribe')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default RemoveFeed
