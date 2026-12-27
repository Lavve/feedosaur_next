import { Refresh } from '@mui/icons-material'
import { Box, IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import ArticleListMenu from '@/components/articles/ArticleListMenu'
import { useRevealOnScroll } from '@/hooks/articles/useRevealOnScroll'
import type { ArticleToolbarProps } from '@/types/components'
import { getsNewArticles } from '@/utils/articleQuery'

const ArticleToolbar = ({
  query,
  header,
  jump,
  isSmooth,
  density,
  onChangeDensity,
  canReadAll,
  onReadAll,
  isReloading,
  onReload,
}: ArticleToolbarProps) => {
  const t = useTranslations('articles')
  const { ref, isHidden } = useRevealOnScroll(jump, isSmooth, density)

  return (
    <Box
      ref={ref}
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 2,
        backgroundColor: 'background.default',
        transform: isHidden ? 'translateY(-100%)' : 'none',
        transition: theme =>
          theme.transitions.create('transform', {
            duration: theme.transitions.duration.shorter,
          }),
        '&:has(:focus-visible)': { transform: 'none' },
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
        density={density}
        onChangeDensity={onChangeDensity}
        canReadAll={canReadAll}
        onReadAll={onReadAll}
      />
    </Box>
  )
}

export default ArticleToolbar
