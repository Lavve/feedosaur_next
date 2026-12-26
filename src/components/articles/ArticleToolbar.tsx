import DoneAll from '@mui/icons-material/DoneAll'
import Refresh from '@mui/icons-material/Refresh'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import { Box, IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import type { ArticleToolbarProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

/** Scrolls away with the list, so that an open article gets all the space. */
const ArticleToolbar = ({
  query,
  header,
  canReadAll,
  onReadAll,
  isReloading,
  onReload,
}: ArticleToolbarProps) => {
  const t = useTranslations('articles')
  const isAll = query.view === 'all'
  const viewLabel = t(isAll ? 'hideRead' : 'showRead')
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 0.5,
        px: 2,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          // A feed has a name, a site and buttons of its own
          flex: { xs: query.subscriptionId ? '1 0 100%' : 1, sm: 1 },
          minWidth: 0,
        }}
      >
        {header}
      </Box>
      {query.view !== 'saved' && (
        <>
          <Tooltip title={t('reload')}>
            <span>
              <IconButton
                onClick={onReload}
                loading={isReloading}
                aria-label={t('reload')}
              >
                <Refresh />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title={viewLabel}>
            <IconButton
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
