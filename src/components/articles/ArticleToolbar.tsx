import DoneAll from '@mui/icons-material/DoneAll'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import { Box, IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import FetchNowButton from '@/components/feeds/FetchNowButton'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { ArticleToolbarProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

/** Scrolls away with the list, so that an open article gets all the space. */
const ArticleToolbar = ({
  query,
  header,
  canReadAll,
  onReadAll,
  isFetching,
  onFetchNow,
}: ArticleToolbarProps) => {
  const t = useTranslations('articles')
  const isAll = query.view === 'all'
  const viewLabel = t(isAll ? 'hideRead' : 'showRead')
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        px: 2,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>{header}</Box>
      {query.view !== 'saved' && (
        <>
          <FetchNowButton isFetching={isFetching} onClick={onFetchNow} />
          <Tooltip title={viewLabel}>
            <IconButton
              component={NextLink}
              href={
                ROUTES.home +
                toQueryString({ ...query, view: isAll ? 'unread' : 'all' })
              }
              aria-label={viewLabel}
              color={isAll ? 'primary' : 'default'}
            >
              {isAll ? <Visibility /> : <VisibilityOffOutlined />}
            </IconButton>
          </Tooltip>
          <Tooltip title={t('readAll')}>
            <span>
              <IconButton
                onClick={onReadAll}
                disabled={!canReadAll}
                aria-label={t('readAll')}
                edge='end'
              >
                <DoneAll />
              </IconButton>
            </span>
          </Tooltip>
        </>
      )}
    </Box>
  )
}

export default ArticleToolbar
