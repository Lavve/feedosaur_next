import Refresh from '@mui/icons-material/Refresh'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { FetchNowButtonProps } from '@/types/components'

const FetchNowButton = ({ isFetching, onClick }: FetchNowButtonProps) => {
  const t = useTranslations('feeds')
  return (
    <Tooltip title={t('fetchNow')}>
      <span>
        <IconButton
          onClick={onClick}
          loading={isFetching}
          aria-label={t('fetchNow')}
        >
          <Refresh />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export default FetchNowButton
