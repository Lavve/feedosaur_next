'use client'

import DoneAll from '@mui/icons-material/DoneAll'
import { Box, Button, CircularProgress, List } from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useCallback } from 'react'
import ArticleRow from '@/components/articles/ArticleRow'
import ArticleToolbar from '@/components/articles/ArticleToolbar'
import EmptyArticles from '@/components/articles/EmptyArticles'
import NewArticlesButton from '@/components/articles/NewArticlesButton'
import ShortcutsDialog from '@/components/articles/ShortcutsDialog'
import { ROUTES } from '@/constants/routes'
import { useArticleActions } from '@/hooks/articles/useArticleActions'
import { useArticleContents } from '@/hooks/articles/useArticleContents'
import { useArticlePages } from '@/hooks/articles/useArticlePages'
import { useArticleShortcuts } from '@/hooks/articles/useArticleShortcuts'
import { useLoadMoreOnScroll } from '@/hooks/articles/useLoadMoreOnScroll'
import { useNewArticles } from '@/hooks/articles/useNewArticles'
import { useOpenArticle } from '@/hooks/articles/useOpenArticle'
import { useReadAll } from '@/hooks/articles/useReadAll'
import { useReloadArticles } from '@/hooks/articles/useReloadArticles'
import type { ArticleListProps } from '@/types/components'
import { getsNewArticles } from '@/utils/articleQuery'

const ArticleList = ({
  hasFeeds,
  query,
  initialPage,
  loadedAt,
  swipe,
  header,
}: ArticleListProps) => {
  const t = useTranslations('articles')
  const router = useRouter()
  const {
    articles,
    setArticles,
    changeArticle,
    loadMore,
    endCursor,
    hasMore,
    allowMore,
    hasFailed,
  } = useArticlePages(query, initialPage)
  const contents = useArticleContents(articles)
  const { markRead, toggleRead, toggleSaved } = useArticleActions(changeArticle)
  const { openId, openArticle, toggle, move } = useOpenArticle(
    articles,
    markRead
  )
  const canReadAll =
    getsNewArticles(query) && articles.some(({ isRead }) => !isRead)
  const readAll = useReadAll(query, loadedAt, articles, setArticles)
  const { missedCount, countNew } = useNewArticles({
    query,
    loadedAt,
    articles,
    endCursor,
    onMoreAtEnd: allowMore,
  })
  const { reload, isReloading } = useReloadArticles(countNew)
  const endRef = useLoadMoreOnScroll(loadMore)
  const openSearch = useCallback(() => router.push(ROUTES.search), [router])
  const { isHelpOpen, closeHelp } = useArticleShortcuts({
    openArticle,
    move,
    toggleRead,
    toggleSaved,
    reload: getsNewArticles(query) ? reload : undefined,
    search: query.view === 'search' ? undefined : openSearch,
  })

  return (
    <>
      {header && (
        <ArticleToolbar
          query={query}
          header={header}
          canReadAll={canReadAll}
          onReadAll={readAll}
          isReloading={isReloading}
          onReload={reload}
        />
      )}
      <NewArticlesButton count={missedCount} onClick={() => router.refresh()} />
      {articles.length === 0 && (
        <EmptyArticles query={query} hasFeeds={hasFeeds} />
      )}
      <List component='div' disablePadding sx={{ maxWidth: 800, mx: 'auto' }}>
        {articles.map(article => (
          <ArticleRow
            key={article.id}
            article={article}
            swipe={swipe}
            isOpen={article.id === openId}
            content={contents[article.id]}
            now={loadedAt}
            onToggle={toggle}
            onToggleRead={toggleRead}
            onToggleSaved={toggleSaved}
          />
        ))}
      </List>
      <Box
        ref={endRef}
        sx={{
          textAlign: 'center',
          py: 3,
          // Room for the last articles to reach the top when they are opened
          minHeight: openId === null ? undefined : '100dvh',
        }}
      >
        {!hasMore && articles.length > 0 && (
          <NewArticlesButton
            count={missedCount}
            onClick={() => router.refresh()}
            isRepeated
          />
        )}
        {!hasMore && canReadAll && (
          <Button onClick={readAll} variant='outlined' startIcon={<DoneAll />}>
            {t('readAll')}
          </Button>
        )}
        {hasMore &&
          (hasFailed ? (
            <Button onClick={loadMore}>{t('loadMore')}</Button>
          ) : (
            <CircularProgress size={24} aria-label={t('loadingMore')} />
          ))}
      </Box>
      <ShortcutsDialog open={isHelpOpen} onClose={closeHelp} />
    </>
  )
}

export default ArticleList
