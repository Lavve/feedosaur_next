import DoneAll from '@mui/icons-material/DoneAll'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import { Box, IconButton, Tooltip } from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { ArticleToolbarProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const ArticleToolbar = ({
  query,
  header,
  canReadAll,
  onReadAll,
}: ArticleToolbarProps) => {
  const isAll = query.view === 'all'
  const viewLabel = isAll ? 'Hide read articles' : 'Show read articles'
  return (
    <Box
      data-toolbar
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 'appBar',
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        px: 2,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
        backgroundColor: 'background.default',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>{header}</Box>
      {query.view !== 'saved' && (
        <>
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
          <Tooltip title='Mark all as read'>
            <span>
              <IconButton
                onClick={onReadAll}
                disabled={!canReadAll}
                aria-label='Mark all as read'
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
