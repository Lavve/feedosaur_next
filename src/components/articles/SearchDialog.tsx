import { Dialog } from '@mui/material'
import { useTranslations } from 'next-intl'
import SearchBox from '@/components/articles/SearchBox'
import type { SearchDialogProps } from '@/types/components'

const SearchDialog = ({ open, onClose, onShowHits }: SearchDialogProps) => {
  const t = useTranslations('search')

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      aria-label={t('title')}
      sx={theme => ({
        '& .MuiDialog-container': { alignItems: 'flex-start' },
        '& .MuiDialog-paper': { mt: '12vh', maxHeight: '76vh' },
        [theme.breakpoints.down('sm')]: {
          '& .MuiDialog-paper': {
            m: 0,
            width: '100%',
            maxHeight: '100%',
            pt: 'env(safe-area-inset-top)',
            borderWidth: '0 0 1px',
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
          },
        },
      })}
    >
      <SearchBox onShowHits={onShowHits} />
    </Dialog>
  )
}

export default SearchDialog
