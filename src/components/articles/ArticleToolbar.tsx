import Refresh from '@mui/icons-material/Refresh'
import { Box, IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import ArticleListMenu from '@/components/articles/ArticleListMenu'
import type { ArticleToolbarProps } from '@/types/components'
import { getsNewArticles } from '@/utils/articleQuery'

const ArticleToolbar = ({
  query,
  header,
  canReadAll,
  onReadAll,
  isReloading,
  onReload,
}: ArticleToolbarProps) => {
  const t = useTranslations('articles')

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
          flex: { xs: query.subscriptionId ? '1 0 100%' : 1, sm: 1 },
          minWidth: 0,
        }}
      >
        {header}
      </Box>
      {getsNewArticles(query) && (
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
      )}
      <ArticleListMenu
        query={query}
        canReadAll={canReadAll}
        onReadAll={onReadAll}
      />
    </Box>
  )
}

export default ArticleToolbar
